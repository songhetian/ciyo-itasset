package com.ciyocloud.itam.service.impl;

import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.ciyocloud.common.mybatis.service.BaseServiceImpl;
import com.ciyocloud.itam.entity.DeviceAccessoriesEntity;
import com.ciyocloud.itam.mapper.DeviceAccessoriesMapper;
import com.ciyocloud.itam.service.DeviceAccessoriesService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class DeviceAccessoriesServiceImpl extends BaseServiceImpl<DeviceAccessoriesMapper, DeviceAccessoriesEntity> implements DeviceAccessoriesService {

    @Override
    public List<DeviceAccessoriesEntity> getByDeviceId(Long deviceId) {
        return list(Wrappers.<DeviceAccessoriesEntity>lambdaQuery().eq(DeviceAccessoriesEntity::getDeviceId, deviceId));
    }

    @Override
    @Transactional
    public void saveByDeviceId(Long deviceId, List<DeviceAccessoriesEntity> accessories) {
        remove(Wrappers.<DeviceAccessoriesEntity>lambdaQuery().eq(DeviceAccessoriesEntity::getDeviceId, deviceId));
        for (DeviceAccessoriesEntity acc : accessories) {
            acc.setDeviceId(deviceId);
        }
        saveBatch(accessories);
    }

    @Override
    @Transactional
    public void removeByDeviceId(Long deviceId) {
        remove(Wrappers.<DeviceAccessoriesEntity>lambdaQuery().eq(DeviceAccessoriesEntity::getDeviceId, deviceId));
    }
}