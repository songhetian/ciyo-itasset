package com.ciyocloud.itam.util;

import cn.dev33.satoken.stp.StpUtil;
import com.ciyocloud.itam.enums.AssetType;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component("assetPerms")
@RequiredArgsConstructor
public class AssetPermissionUtils {

    public boolean hasAssetPermi(String assetType, String action) {
        if (assetType == null || assetType.isEmpty()) {
            return false;
        }

        String resource = getResourceName(assetType);
        if (resource == null) {
            return false;
        }

        String permission = "itam:" + resource + ":" + action;
        return StpUtil.hasPermission(permission);
    }

    private String getResourceName(String assetType) {
        if (AssetType.DEVICE.getCode().equals(assetType)) {
            return "devices";
        } else if (AssetType.ACCESSORY.getCode().equals(assetType)) {
            return "accessories";
        }
        return null;
    }
}
