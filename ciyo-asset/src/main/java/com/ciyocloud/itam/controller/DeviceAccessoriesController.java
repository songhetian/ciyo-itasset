package com.ciyocloud.itam.controller;

import com.ciyocloud.common.util.Result;
import com.ciyocloud.itam.entity.DeviceAccessoriesEntity;
import com.ciyocloud.itam.service.DeviceAccessoriesService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 设备配件清单Controller
 */
@RestController
@RequestMapping("/itam/device-accessories")
@RequiredArgsConstructor
public class DeviceAccessoriesController {

    private final DeviceAccessoriesService deviceAccessoriesService;

    @GetMapping("/device/{deviceId}")
    public Result<List<DeviceAccessoriesEntity>> getByDeviceId(@PathVariable Long deviceId) {
        return Result.success(deviceAccessoriesService.getByDeviceId(deviceId));
    }

    @PostMapping("/device/{deviceId}")
    public Result<Void> saveByDeviceId(@PathVariable Long deviceId, @RequestBody List<DeviceAccessoriesEntity> accessories) {
        deviceAccessoriesService.saveByDeviceId(deviceId, accessories);
        return Result.success();
    }

    @DeleteMapping("/device/{deviceId}")
    public Result<Void> removeByDeviceId(@PathVariable Long deviceId) {
        deviceAccessoriesService.removeByDeviceId(deviceId);
        return Result.success();
    }
}