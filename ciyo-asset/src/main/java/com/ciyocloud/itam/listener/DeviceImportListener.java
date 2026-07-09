package com.ciyocloud.itam.listener;

import cn.hutool.core.util.ObjectUtil;
import cn.hutool.core.util.StrUtil;
import com.alibaba.excel.context.AnalysisContext;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.ciyocloud.common.exception.BusinessException;
import com.ciyocloud.excel.core.SseProgressExcelListener;
import com.ciyocloud.itam.entity.DeviceEntity;
import com.ciyocloud.itam.entity.ModelsEntity;
import com.ciyocloud.itam.enums.AllocationOwnerType;
import com.ciyocloud.itam.enums.AssetType;
import com.ciyocloud.itam.event.AssetChangedEvent;
import com.ciyocloud.itam.service.AllocationsService;
import com.ciyocloud.itam.service.DeviceService;
import com.ciyocloud.itam.service.ModelsService;
import com.ciyocloud.itam.vo.DeviceVO;
import com.ciyocloud.system.entity.SysUserEntity;
import com.ciyocloud.system.service.SysUserService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Component;

@Slf4j
public class DeviceImportListener extends SseProgressExcelListener<DeviceVO> {

    private final DeviceService deviceService;
    private final ModelsService modelsService;
    private final SysUserService sysUserService;
    private final AllocationsService allocationsService;
    private final ApplicationEventPublisher eventPublisher;
    private final Long operatorId;

    /**
     * 全参构造函数，通过依赖注入传入所有依赖，避免使用 SpringContextUtils。
     */
    public DeviceImportListener(String progressKey, Long userId,
                                 DeviceService deviceService,
                                 ModelsService modelsService,
                                 SysUserService sysUserService,
                                 AllocationsService allocationsService,
                                 ApplicationEventPublisher eventPublisher) {
        super(progressKey, userId, false, 50, 1000);
        this.deviceService = deviceService;
        this.modelsService = modelsService;
        this.sysUserService = sysUserService;
        this.allocationsService = allocationsService;
        this.eventPublisher = eventPublisher;
        this.operatorId = userId;
    }

    /**
     * 旧构造函数（兼容保留，内部仍使用 SpringContextUtils 获取依赖）。
     */
    @Deprecated
    public DeviceImportListener(String progressKey, Long userId) {
        super(progressKey, userId, false, 50, 1000);
        this.deviceService = com.ciyocloud.common.util.SpringContextUtils.getBean(DeviceService.class);
        this.modelsService = com.ciyocloud.common.util.SpringContextUtils.getBean(ModelsService.class);
        this.sysUserService = com.ciyocloud.common.util.SpringContextUtils.getBean(SysUserService.class);
        this.allocationsService = com.ciyocloud.common.util.SpringContextUtils.getBean(AllocationsService.class);
        this.eventPublisher = com.ciyocloud.common.util.SpringContextUtils.getBean(ApplicationEventPublisher.class);
        this.operatorId = userId;
    }

    @Override
    public void processData(DeviceVO device, AnalysisContext context) {
        int currentRow = context.readRowHolder().getRowIndex() + 1;

        if (StrUtil.isBlank(device.getModelName())) {
            throw new BusinessException(String.format("第%d行 型号名称不能为空", currentRow));
        }
        if (ObjectUtil.isNull(device.getAssetsStatus())) {
            throw new BusinessException(String.format("第%d行 设备状态不能为空", currentRow));
        }

        ModelsEntity model = modelsService.getOneSafe(new LambdaQueryWrapper<ModelsEntity>().eq(ModelsEntity::getName, device.getModelName()));
        if (model == null) {
            throw new BusinessException(String.format("第%d行 型号 '%s' 不存在", currentRow, device.getModelName()));
        }
        device.setModelId(model.getId());
        device.setCategoryId(model.getCategoryId());

        if (StrUtil.isNotBlank(device.getAssignedToName())) {
            SysUserEntity user = sysUserService.getOne(new LambdaQueryWrapper<SysUserEntity>().eq(SysUserEntity::getUserName, device.getAssignedToName()));
            if (user == null) {
                throw new BusinessException(String.format("第%d行 分配给谁 '%s' 不存在", currentRow, device.getAssignedToName()));
            }
            device.setAssignedTo(user.getId());
        }

        DeviceEntity existing = null;
        if (StrUtil.isNotBlank(device.getDeviceNo())) {
            existing = deviceService.getOneSafe(new LambdaQueryWrapper<DeviceEntity>().eq(DeviceEntity::getDeviceNo, device.getDeviceNo()));
        }

        if (ObjectUtil.isNull(existing)) {
            device.setCreateBy(operatorId);
            device.setDeleted(0);
            deviceService.save(device);
        } else {
            if (device.getId() != null && device.getId().equals(existing.getId())) {
                device.setUpdateBy(operatorId);
                device.setCreateBy(existing.getCreateBy());
                device.setCreateTime(existing.getCreateTime());
                device.setDeleted(existing.getDeleted());
                deviceService.updateById(device);
            } else {
                String identifier = StrUtil.isNotBlank(device.getSerial()) ? "序列号 '" + device.getSerial() + "'" : "设备编号 '" + device.getDeviceNo() + "'";
                throw new BusinessException(String.format("第%d行 %s 已存在", currentRow, identifier));
            }
        }

        if (device.getAssignedTo() != null) {
            com.ciyocloud.itam.entity.AllocationsEntity allocation = new com.ciyocloud.itam.entity.AllocationsEntity();
            allocation.setItemType(AssetType.DEVICE);
            allocation.setItemId(device.getId());
            allocation.setOwnerType(AllocationOwnerType.USER);
            allocation.setOwnerId(device.getAssignedTo());
            allocation.setQuantity(1);
            allocation.setNote("导入时分配");
            allocationsService.allocate(allocation);
        }

        eventPublisher.publishEvent(new AssetChangedEvent(AssetType.DEVICE, device.getId(), AssetChangedEvent.ChangeType.SAVE));
    }
}