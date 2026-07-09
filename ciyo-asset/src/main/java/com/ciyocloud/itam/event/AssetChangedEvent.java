package com.ciyocloud.itam.event;

import com.ciyocloud.itam.enums.AssetType;
import lombok.Getter;

/**
 * 资产变更事件
 * <p>
 * 当资产（设备/配件/耗材/软件授权/服务）发生增删改时发布，
 * 用于解耦统计同步等副作用。
 */
@Getter
public class AssetChangedEvent {

    /**
     * 变更类型
     */
    public enum ChangeType {
        SAVE,
        UPDATE,
        DELETE
    }

    private final AssetType assetType;
    private final Long assetId;
    private final ChangeType changeType;

    public AssetChangedEvent(AssetType assetType, Long assetId, ChangeType changeType) {
        this.assetType = assetType;
        this.assetId = assetId;
        this.changeType = changeType;
    }
}