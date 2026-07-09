package com.ciyocloud.itam.controller;

import com.ciyocloud.common.util.Result;
import com.ciyocloud.itam.entity.DeviceUpgradesEntity;
import com.ciyocloud.itam.service.DeviceUpgradesService;
import com.ciyocloud.oplog.annotation.Log;
import com.ciyocloud.oplog.enums.BusinessType;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/itam/device-upgrades")
@RequiredArgsConstructor
public class DeviceUpgradesController {

    private final DeviceUpgradesService deviceUpgradesService;

    @GetMapping("/device/{deviceId}")
    public Result<List<DeviceUpgradesEntity>> getByDeviceId(@PathVariable Long deviceId) {
        return Result.success(deviceUpgradesService.getByDeviceId(deviceId));
    }

    @GetMapping("/recent")
    public Result<List<DeviceUpgradesEntity>> getRecentUpgrades(@RequestParam(defaultValue = "10") int limit) {
        return Result.success(deviceUpgradesService.getRecentUpgrades(limit));
    }

    @Log(title = "设备升级", businessType = BusinessType.INSERT)
    @PostMapping("/add")
    public Result<Void> addAccessory(
            @RequestParam Long deviceId,
            @RequestParam Long accessoryId,
            @RequestParam(defaultValue = "1") Integer quantity,
            @RequestParam(required = false) String note) {
        deviceUpgradesService.addAccessory(deviceId, accessoryId, quantity, note);
        return Result.success();
    }

    @Log(title = "设备升级", businessType = BusinessType.UPDATE)
    @PostMapping("/replace")
    public Result<Void> replaceAccessory(
            @RequestParam Long deviceId,
            @RequestParam Long originalAccessoryId,
            @RequestParam Long newAccessoryId,
            @RequestParam(defaultValue = "1") Integer quantity,
            @RequestParam(required = false) String note) {
        deviceUpgradesService.replaceAccessory(deviceId, originalAccessoryId, newAccessoryId, quantity, note);
        return Result.success();
    }

    @Log(title = "设备升级", businessType = BusinessType.UPDATE)
    @PostMapping("/remove")
    public Result<Void> removeAccessory(
            @RequestParam Long deviceId,
            @RequestParam Long accessoryId,
            @RequestParam(defaultValue = "1") Integer quantity,
            @RequestParam(required = false) String note) {
        deviceUpgradesService.removeAccessory(deviceId, accessoryId, quantity, note);
        return Result.success();
    }
}