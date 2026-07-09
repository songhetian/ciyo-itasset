package com.ciyocloud.itam.enums;

import com.baomidou.mybatisplus.annotation.EnumValue;
import com.ciyocloud.common.entity.IDictEnum;
import com.fasterxml.jackson.annotation.JsonValue;
import lombok.AllArgsConstructor;
import lombok.Getter;

/**
 * 资产类型枚举
 *
 * @author codeck
 * @since 2026-01-01
 */
@Getter
@AllArgsConstructor
public enum AssetType implements IDictEnum<String> {

    /**
     * 设备
     */
    DEVICE("device", "设备"),

    /**
     * 配件
     */
    ACCESSORY("accessory", "配件");

    @EnumValue
    @JsonValue
    private final String code;
    private final String desc;

    @Override
    public String getValue() {
        return this.code;
    }

    public static AssetType fromCode(String code) {
        for (AssetType value : values()) {
            if (value.getCode().equals(code)) {
                return value;
            }
        }
        return DEVICE;
    }
}
