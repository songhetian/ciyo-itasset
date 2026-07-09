package com.ciyocloud.itam.service.handler;

import com.ciyocloud.common.exception.BusinessException;
import com.ciyocloud.itam.entity.AccessoriesEntity;
import com.ciyocloud.itam.enums.AllocationOwnerType;
import com.ciyocloud.itam.enums.AssetType;
import com.ciyocloud.itam.service.AccessoriesService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

/**
 * 配件资源状态处理器
 *
 * <p>分配时减少库存数量，归还时增加库存数量。
 */
@Component
@RequiredArgsConstructor
public class AccessoryStatusHandler implements ResourceStatusHandler {

    private final AccessoriesService accessoriesService;

    @Override
    public AssetType getAssetType() {
        return AssetType.ACCESSORY;
    }

    @Override
    public boolean onAllocate(Long itemId, Long ownerId, AllocationOwnerType ownerType, Integer quantity) {
        AccessoriesEntity accessory = accessoriesService.getById(itemId);
        if (accessory == null) {
            throw new BusinessException("配件不存在");
        }
        int currentQty = accessory.getQuantity() != null ? accessory.getQuantity() : 0;
        int qty = quantity != null ? quantity : 1;
        if (currentQty < qty) {
            throw new BusinessException("配件库存不足，当前库存: " + currentQty + "，需分配: " + qty);
        }
        accessory.setQuantity(currentQty - qty);
        return accessoriesService.updateById(accessory);
    }

    @Override
    public boolean onDeallocate(Long itemId, Integer quantity) {
        AccessoriesEntity accessory = accessoriesService.getById(itemId);
        if (accessory == null) {
            throw new BusinessException("配件不存在");
        }
        int currentQty = accessory.getQuantity() != null ? accessory.getQuantity() : 0;
        int qty = quantity != null ? quantity : 1;
        accessory.setQuantity(currentQty + qty);
        return accessoriesService.updateById(accessory);
    }
}
