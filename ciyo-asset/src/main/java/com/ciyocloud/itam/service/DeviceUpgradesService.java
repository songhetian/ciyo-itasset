package com.ciyocloud.itam.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.ciyocloud.itam.entity.DeviceUpgradesEntity;

import java.util.List;

/**
 * 设备升级记录Service接口
 */
public interface DeviceUpgradesService extends IService<DeviceUpgradesEntity> {

    List<DeviceUpgradesEntity> getByDeviceId(Long deviceId);

    List<DeviceUpgradesEntity> getRecentUpgrades(int limit);

    void addAccessory(Long deviceId, Long accessoryId, Integer quantity, String note);

    void replaceAccessory(Long deviceId, Long originalAccessoryId, Long newAccessoryId, Integer quantity, String note);

    void removeAccessory(Long deviceId, Long accessoryId, Integer quantity, String note);
}