package com.ciyocloud.itam.controller;

import cn.dev33.satoken.annotation.SaCheckPermission;
import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.ciyocloud.common.util.Result;
import com.ciyocloud.itam.entity.InventoryDetailsEntity;
import com.ciyocloud.itam.enums.InventoryResult;
import com.ciyocloud.itam.mapper.InventoryDetailsMapper;
import com.ciyocloud.itam.service.DeviceDetailService;
import com.ciyocloud.itam.vo.DeviceScanVO;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RequiredArgsConstructor
@RestController
@RequestMapping("/itam/device/scan")
public class DeviceScanController {

    private final DeviceDetailService deviceDetailService;
    private final InventoryDetailsMapper inventoryDetailsMapper;

    @GetMapping(value = "/detail/{deviceNo}")
    @SaCheckPermission("itam:device:scan")
    public Result<DeviceScanVO> getDetailByNo(@PathVariable String deviceNo) {
        return Result.success(deviceDetailService.getDeviceDetailByNo(deviceNo));
    }

    @GetMapping("/stocktake/{deviceId}")
    public Result<List<InventoryDetailsEntity>> getStocktakeTasks(@PathVariable Long deviceId) {
        QueryWrapper<InventoryDetailsEntity> wrapper = new QueryWrapper<>();
        wrapper.eq("device_id", deviceId);
        wrapper.eq("deleted", 0);
        wrapper.eq("result", InventoryResult.PENDING);
        wrapper.orderByDesc("create_time");
        List<InventoryDetailsEntity> details = inventoryDetailsMapper.selectList(wrapper);
        return Result.success(details);
    }

}
