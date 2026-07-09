package com.ciyocloud.itam.service;

import com.ciyocloud.common.mybatis.service.BaseService;
import com.ciyocloud.itam.entity.DeviceAccessoriesEntity;

import java.util.List;

public interface DeviceAccessoriesService extends BaseService<DeviceAccessoriesEntity> {
    List<DeviceAccessoriesEntity> getByDeviceId(Long deviceId);
    void saveByDeviceId(Long deviceId, List<DeviceAccessoriesEntity> accessories);
    void removeByDeviceId(Long deviceId);
}