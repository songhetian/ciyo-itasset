package com.ciyocloud.itam.service.impl;

import cn.hutool.core.util.StrUtil;
import com.alibaba.excel.EasyExcel;
import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.ciyocloud.common.exception.BusinessException;
import com.ciyocloud.itam.entity.AllocationsEntity;
import com.ciyocloud.itam.entity.DeviceEntity;
import com.ciyocloud.itam.entity.ModelsEntity;
import com.ciyocloud.itam.enums.AssetType;
import com.ciyocloud.itam.enums.DeviceStatus;
import com.ciyocloud.itam.event.AssetChangedEvent;
import com.ciyocloud.itam.listener.DeviceImportListener;
import com.ciyocloud.itam.mapper.DeviceDetailMapper;
import com.ciyocloud.itam.mapper.DeviceMapper;
import com.ciyocloud.itam.req.DevicePageReq;
import com.ciyocloud.itam.service.AllocationsService;
import com.ciyocloud.itam.service.DeviceService;
import com.ciyocloud.itam.service.ModelsService;
import com.ciyocloud.itam.service.base.BaseAssetService;
import com.ciyocloud.itam.vo.DeviceDetailVO;
import com.ciyocloud.itam.vo.DeviceVO;
import com.ciyocloud.system.service.SysUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.io.InputStream;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/**
 * 设备管理Service业务层处理
 *
 * @author codeck
 * @since 2025-12-29 20:10:27
 */
@Service
@RequiredArgsConstructor
public class DeviceServiceImpl extends BaseAssetService<DeviceMapper, DeviceEntity> implements DeviceService {

    private final ModelsService modelsService;
    private final SysUserService sysUserService;
    private final AllocationsService allocationsService;
    private final DeviceDetailMapper deviceDetailMapper;

    @Override
    protected AssetType getAssetType() {
        return AssetType.DEVICE;
    }

    @Override
    protected String getCodeFieldName() {
        return "device_no";
    }

    @Override
    protected Long getCategoryId(DeviceEntity entity) {
        ModelsEntity model = modelsService.getById(entity.getModelId());
        if (model == null) {
            throw new BusinessException("关联型号不存在");
        }
        return model.getCategoryId();
    }

    @Override
    protected String getDuplicateCodeErrorMessage() {
        return "设备编号已存在";
    }

    @Override
    public Page<DeviceVO> queryPageVo(Page<DeviceEntity> page, DevicePageReq req) {
        QueryWrapper<DeviceEntity> queryWrapper = getDeviceVOQueryWrapper(req);
        Page<DeviceVO> voPage = new Page<>(page.getCurrent(), page.getSize());
        return baseMapper.selectPageVo(voPage, queryWrapper);
    }

    @Override
    public List<DeviceVO> queryListVo(DevicePageReq req) {
        QueryWrapper<DeviceEntity> queryWrapper = getDeviceVOQueryWrapper(req);
        return baseMapper.selectListVo(queryWrapper);
    }

    private QueryWrapper<DeviceEntity> getDeviceVOQueryWrapper(DevicePageReq req) {
        QueryWrapper<DeviceEntity> queryWrapper = new QueryWrapper<>();
        if (req != null) {
            queryWrapper.eq(req.getModelId() != null, "t1.model_id", req.getModelId())
                    .eq("t1.deleted", 0)
                    .eq(req.getAssetsStatus() != null, "t1.assets_status", req.getAssetsStatus())
                    .like(StringUtils.hasText(req.getName()), "t1.name", req.getName())
                    .eq(StringUtils.hasText(req.getSerial()), "t1.serial", req.getSerial())
                    .eq(StringUtils.hasText(req.getDeviceNo()), "t1.device_no", req.getDeviceNo())
                    .eq(req.getAssignedTo() != null, "t1.assigned_to", req.getAssignedTo())
                    .like(StringUtils.hasText(req.getAssignedToName()), "u.nick_name", req.getAssignedToName());
        }
        queryWrapper.orderByDesc("t1.create_time");
        return queryWrapper;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean scrap(List<Long> ids) {
        List<DeviceEntity> list = new ArrayList<>();
        for (Long id : ids) {
            DeviceEntity entity = new DeviceEntity();
            entity.setId(id);
            entity.setAssetsStatus(DeviceStatus.SCRAPPED);
            list.add(entity);
        }
        boolean result = updateBatchById(list);
        if (result) {
            for (Long id : ids) {
                eventPublisher.publishEvent(new AssetChangedEvent(AssetType.DEVICE, id, AssetChangedEvent.ChangeType.UPDATE));
            }
        }
        return result;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean recover(List<Long> ids) {
        List<DeviceEntity> list = new ArrayList<>();
        for (Long id : ids) {
            DeviceEntity entity = new DeviceEntity();
            entity.setId(id);
            entity.setAssetsStatus(DeviceStatus.IN_STOCK);
            list.add(entity);
        }
        boolean result = updateBatchById(list);
        if (result) {
            for (Long id : ids) {
                eventPublisher.publishEvent(new AssetChangedEvent(AssetType.DEVICE, id, AssetChangedEvent.ChangeType.UPDATE));
            }
        }
        return result;
    }

    @Override
    public Map<String, Object> getSummaryStats() {
        LocalDate now = LocalDate.now();
        LocalDate soonDate = now.plusDays(30);
        return baseMapper.selectSummaryStats(now, soonDate);
    }

    @Override
    public boolean removeDevicesByIds(List<Long> ids) {
        return removeWithStats(ids);
    }

    @Override
    public void importDevices(String progressKey, InputStream inputStream, Long userId) {
        DeviceImportListener listener = new DeviceImportListener(
                progressKey, userId,
                this, modelsService, sysUserService, allocationsService, eventPublisher);
        EasyExcel.read(inputStream, DeviceVO.class, listener)
                .sheet()
                .doRead();
    }

    @Override
    public boolean allocate(AllocationsEntity allocation) {
        allocation.setItemType(AssetType.DEVICE);
        return allocationsService.allocate(allocation);
    }

    @Override
    public boolean deallocate(Long id) {
        return allocationsService.deallocate(id);
    }

    @Override
    public DeviceDetailVO getDeviceDetail(Long id) {
        return deviceDetailMapper.selectDeviceDetailById(id);
    }

    @Override
    public DeviceEntity getByDeviceNo(String deviceNo) {
        QueryWrapper<DeviceEntity> queryWrapper = new QueryWrapper<>();
        queryWrapper.eq("device_no", deviceNo);
        return baseMapper.selectOne(queryWrapper);
    }

    @Override
    public Long countDevices() {
        return count(new QueryWrapper<DeviceEntity>().eq("deleted", 0));
    }

}
