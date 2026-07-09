package com.ciyocloud.itam.service.handler;

import com.ciyocloud.itam.enums.AllocationOwnerType;
import com.ciyocloud.itam.enums.AssetType;

/**
 * 资源状态处理器接口
 *
 * <p>每种资产类型实现此接口，处理分配/归还时的状态变更。
 * AllocationsServiceImpl 通过此接口分发，避免 switch-case 耦合。
 */
public interface ResourceStatusHandler {

    /**
     * 返回此处理器负责的资产类型
     */
    AssetType getAssetType();

    /**
     * 分配资源时更新状态
     *
     * @param itemId    资源ID
     * @param ownerId   归属ID（用户ID或位置ID）
     * @param ownerType 归属类型
     * @param quantity  数量（设备忽略此参数）
     * @return 是否成功
     */
    boolean onAllocate(Long itemId, Long ownerId, AllocationOwnerType ownerType, Integer quantity);

    /**
     * 归还资源时还原状态
     *
     * @param itemId   资源ID
     * @param quantity 数量（设备忽略此参数）
     * @return 是否成功
     */
    boolean onDeallocate(Long itemId, Integer quantity);
}
