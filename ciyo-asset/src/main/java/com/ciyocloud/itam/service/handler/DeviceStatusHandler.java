package com.ciyocloud.itam.service.handler;

import com.ciyocloud.common.exception.BusinessException;
import com.ciyocloud.itam.entity.DeviceEntity;
import com.ciyocloud.itam.enums.AllocationOwnerType;
import com.ciyocloud.itam.enums.AssetType;
import com.ciyocloud.itam.enums.DeviceStatus;
import com.ciyocloud.itam.service.DeviceService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DeviceStatusHandler implements ResourceStatusHandler {

    private final DeviceService deviceService;

    @Override
    public AssetType getAssetType() {
        return AssetType.DEVICE;
    }

    @Override
    public boolean onAllocate(Long itemId, Long ownerId, AllocationOwnerType ownerType, Integer quantity) {
        DeviceEntity device = deviceService.getById(itemId);
        if (device == null) {
            throw new BusinessException("设备不存在");
        }
        if (!DeviceStatus.IN_STOCK.equals(device.getAssetsStatus())) {
            if (DeviceStatus.SCRAPPED.equals(device.getAssetsStatus())) {
                throw new BusinessException("设备已报废，无法分配");
            }
            if (DeviceStatus.MAINTENANCE.equals(device.getAssetsStatus())) {
                throw new BusinessException("设备维修中，无法分配");
            }
            throw new BusinessException("设备状态异常，无法分配");
        }
        device.setAssetsStatus(DeviceStatus.USING);
        if (AllocationOwnerType.USER.equals(ownerType)) {
            device.setAssignedTo(ownerId);
        }
        return deviceService.updateById(device);
    }

    @Override
    public boolean onDeallocate(Long itemId, Integer quantity) {
        DeviceEntity device = deviceService.getById(itemId);
        if (device == null) {
            throw new BusinessException("设备不存在");
        }
        if (!DeviceStatus.USING.equals(device.getAssetsStatus())) {
            throw new BusinessException("设备未在使用中，无法归还");
        }
        device.setAssetsStatus(DeviceStatus.IN_STOCK);
        device.setAssignedTo(null);
        return deviceService.updateById(device);
    }
}