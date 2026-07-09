package com.ciyocloud.itam.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.ciyocloud.itam.entity.DeviceAccessoriesEntity;
import com.ciyocloud.itam.entity.DeviceUpgradesEntity;
import com.ciyocloud.itam.enums.UpgradeOperationType;
import com.ciyocloud.itam.mapper.DeviceUpgradesMapper;
import com.ciyocloud.itam.service.DeviceAccessoriesService;
import com.ciyocloud.itam.service.DeviceUpgradesService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * 设备升级记录Service实现类
 */
@Service
@RequiredArgsConstructor
public class DeviceUpgradesServiceImpl extends ServiceImpl<DeviceUpgradesMapper, DeviceUpgradesEntity> implements DeviceUpgradesService {

    private final DeviceUpgradesMapper deviceUpgradesMapper;
    private final DeviceAccessoriesService deviceAccessoriesService;

    @Override
    public List<DeviceUpgradesEntity> getByDeviceId(Long deviceId) {
        return deviceUpgradesMapper.selectByDeviceId(deviceId);
    }

    @Override
    public List<DeviceUpgradesEntity> getRecentUpgrades(int limit) {
        return deviceUpgradesMapper.selectRecentUpgrades(limit);
    }

    @Override
    @Transactional
    public void addAccessory(Long deviceId, Long accessoryId, Integer quantity, String note) {
        DeviceUpgradesEntity upgrade = new DeviceUpgradesEntity();
        upgrade.setDeviceId(deviceId);
        upgrade.setAccessoryId(accessoryId);
        upgrade.setOperationType(UpgradeOperationType.ADD.getCode());
        upgrade.setQuantity(quantity != null ? quantity : 1);
        upgrade.setNote(note);
        save(upgrade);

        List<DeviceAccessoriesEntity> existing = deviceAccessoriesService.getByDeviceId(deviceId);
        boolean found = false;
        for (DeviceAccessoriesEntity acc : existing) {
            if (acc.getAccessoryId().equals(accessoryId)) {
                acc.setQuantity(acc.getQuantity() + upgrade.getQuantity());
                deviceAccessoriesService.updateById(acc);
                found = true;
                break;
            }
        }
        if (!found) {
            DeviceAccessoriesEntity newAcc = new DeviceAccessoriesEntity();
            newAcc.setDeviceId(deviceId);
            newAcc.setAccessoryId(accessoryId);
            newAcc.setQuantity(upgrade.getQuantity());
            deviceAccessoriesService.save(newAcc);
        }
    }

    @Override
    @Transactional
    public void replaceAccessory(Long deviceId, Long originalAccessoryId, Long newAccessoryId, Integer quantity, String note) {
        DeviceUpgradesEntity upgrade = new DeviceUpgradesEntity();
        upgrade.setDeviceId(deviceId);
        upgrade.setAccessoryId(newAccessoryId);
        upgrade.setOperationType(UpgradeOperationType.REPLACE.getCode());
        upgrade.setOriginalAccessoryId(originalAccessoryId);
        upgrade.setQuantity(quantity != null ? quantity : 1);
        upgrade.setNote(note);
        save(upgrade);

        List<DeviceAccessoriesEntity> existing = deviceAccessoriesService.getByDeviceId(deviceId);
        for (DeviceAccessoriesEntity acc : existing) {
            if (acc.getAccessoryId().equals(originalAccessoryId)) {
                acc.setAccessoryId(newAccessoryId);
                acc.setQuantity(upgrade.getQuantity());
                deviceAccessoriesService.updateById(acc);
                break;
            }
        }
    }

    @Override
    @Transactional
    public void removeAccessory(Long deviceId, Long accessoryId, Integer quantity, String note) {
        DeviceUpgradesEntity upgrade = new DeviceUpgradesEntity();
        upgrade.setDeviceId(deviceId);
        upgrade.setAccessoryId(accessoryId);
        upgrade.setOperationType(UpgradeOperationType.REMOVE.getCode());
        upgrade.setQuantity(quantity != null ? quantity : 1);
        upgrade.setNote(note);
        save(upgrade);

        List<DeviceAccessoriesEntity> existing = deviceAccessoriesService.getByDeviceId(deviceId);
        for (DeviceAccessoriesEntity acc : existing) {
            if (acc.getAccessoryId().equals(accessoryId)) {
                int newQuantity = acc.getQuantity() - upgrade.getQuantity();
                if (newQuantity <= 0) {
                    deviceAccessoriesService.removeById(acc.getId());
                } else {
                    acc.setQuantity(newQuantity);
                    deviceAccessoriesService.updateById(acc);
                }
                break;
            }
        }
    }
}