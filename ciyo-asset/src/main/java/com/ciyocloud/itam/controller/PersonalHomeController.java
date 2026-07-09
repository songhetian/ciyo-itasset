package com.ciyocloud.itam.controller;

import cn.hutool.core.collection.CollUtil;
import cn.hutool.core.date.DateUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.ciyocloud.common.entity.request.PageRequest;
import com.ciyocloud.common.entity.vo.PageResultVO;
import com.ciyocloud.common.util.Result;
import com.ciyocloud.common.util.SecurityUtils;
import com.ciyocloud.itam.entity.AllocationsEntity;
import com.ciyocloud.itam.entity.DeviceEntity;
import com.ciyocloud.itam.enums.AllocationOwnerType;
import com.ciyocloud.itam.enums.AllocationStatus;
import com.ciyocloud.itam.enums.AssetType;
import com.ciyocloud.itam.enums.DeviceStatus;
import com.ciyocloud.itam.req.DevicePageReq;
import com.ciyocloud.itam.req.ReturnDeviceReq;
import com.ciyocloud.itam.service.AllocationsService;
import com.ciyocloud.itam.service.DeviceService;
import com.ciyocloud.itam.vo.DeviceVO;
import com.ciyocloud.itam.vo.PersonalStatsVO;
import com.ciyocloud.itam.entity.ApplicationsEntity;
import com.ciyocloud.itam.service.ApplicationsService;
import com.ciyocloud.itam.vo.ApplicationsVO;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/itam/personal")
@RequiredArgsConstructor
public class PersonalHomeController {

    private final DeviceService deviceService;
    private final AllocationsService allocationsService;
    private final ApplicationsService applicationsService;

    @GetMapping("/stats")
    public Result<PersonalStatsVO> getStats() {
        Long userId = SecurityUtils.getUserId();
        PersonalStatsVO stats = new PersonalStatsVO();

        LambdaQueryWrapper<DeviceEntity> deviceWrapper = Wrappers.lambdaQuery();
        deviceWrapper.eq(DeviceEntity::getAssignedTo, userId);
        deviceWrapper.ne(DeviceEntity::getAssetsStatus, DeviceStatus.SCRAPPED);
        long deviceCount = deviceService.count(deviceWrapper);
        stats.setDeviceCount(deviceCount);

        if (deviceCount > 0) {
            List<DeviceEntity> devices = deviceService.page(new Page<>(1, 2), Wrappers.<DeviceEntity>lambdaQuery()
                    .eq(DeviceEntity::getAssignedTo, userId)
                    .ne(DeviceEntity::getAssetsStatus, DeviceStatus.SCRAPPED)
                    .orderByDesc(DeviceEntity::getCreateTime)).getRecords();
            String deviceDetail = devices.stream()
                    .map(DeviceEntity::getName)
                    .reduce((a, b) -> a + ", " + b)
                    .orElse("");
            stats.setDeviceDetail(deviceDetail);
        } else {
            stats.setDeviceDetail("暂无设备");
        }

        LambdaQueryWrapper<AllocationsEntity> allocationWrapper = Wrappers.lambdaQuery();
        allocationWrapper.eq(AllocationsEntity::getOwnerType, AllocationOwnerType.USER);
        allocationWrapper.eq(AllocationsEntity::getOwnerId, userId);
        allocationWrapper.orderByAsc(AllocationsEntity::getAssignDate);
        List<AllocationsEntity> allocList = allocationsService.page(new Page<>(1, 1), allocationWrapper).getRecords();
        AllocationsEntity firstAllocation = CollUtil.getFirst(allocList);

        if (firstAllocation != null) {
            long days = DateUtil.betweenDay(DateUtil.parse(firstAllocation.getAssignDate().toString()), DateUtil.date(), true);
            stats.setDaysInUse(days);
            stats.setDaysInUseDetail("自 " + DateUtil.format(firstAllocation.getAssignDate(), "yyyy-MM-dd") + " 起算");
        } else {
            stats.setDaysInUse(0L);
            stats.setDaysInUseDetail("暂无使用记录");
        }

        LambdaQueryWrapper<AllocationsEntity> expiringWrapper = Wrappers.lambdaQuery();
        expiringWrapper.eq(AllocationsEntity::getOwnerType, AllocationOwnerType.USER);
        expiringWrapper.eq(AllocationsEntity::getOwnerId, userId);
        expiringWrapper.eq(AllocationsEntity::getStatus, AllocationStatus.ACTIVE);
        expiringWrapper.isNotNull(AllocationsEntity::getExpectedReturnDate);
        expiringWrapper.le(AllocationsEntity::getExpectedReturnDate, LocalDateTime.now().plusDays(30));
        long expiringCount = allocationsService.count(expiringWrapper);
        stats.setExpiringCount(expiringCount);

        if (expiringCount > 0) {
            stats.setExpiringDetail(expiringCount + " 个资产即将到期");
        } else {
            stats.setExpiringDetail("暂无设备即将到期");
        }

        return Result.success(stats);
    }

    @GetMapping("/devices")
    public Result<PageResultVO<DeviceVO>> getMyDevices(PageRequest page, DevicePageReq req) {
        req.setAssignedTo(SecurityUtils.getUserId());
        return Result.success(new PageResultVO<>(deviceService.queryPageVo(page.toMpPage(), req)));
    }

    @PostMapping("/return")
    public Result<Boolean> submitReturn(@RequestBody ReturnDeviceReq req) {
        DeviceEntity device = deviceService.getById(req.getDeviceId());
        if (device == null) {
            return Result.failed("设备不存在");
        }
        if (!device.getAssignedTo().equals(SecurityUtils.getUserId())) {
            return Result.failed("您没有该设备的归还权限");
        }
        return Result.success(allocationsService.closeAllocation(AssetType.DEVICE, req.getDeviceId()));
    }

    @GetMapping("/requests")
    public Result<PageResultVO<ApplicationsVO>> getMyRequests(PageRequest page) {
        ApplicationsEntity query = new ApplicationsEntity();
        query.setApplicantId(SecurityUtils.getUserId());
        return Result.success(new PageResultVO<>(applicationsService.queryPageVo(page.toMpPage(), query)));
    }

}
