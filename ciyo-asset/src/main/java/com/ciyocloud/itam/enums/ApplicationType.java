package com.ciyocloud.itam.enums;

import com.baomidou.mybatisplus.annotation.EnumValue;
import com.ciyocloud.common.entity.IDictEnum;
import com.fasterxml.jackson.annotation.JsonValue;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public enum ApplicationType implements IDictEnum<String> {
    DEVICE_ALLOCATION("device", "设备领用"),
    ACCESSORY_CLAIM("accessory", "配件申领"),
    REPAIR("repair", "维修申请");

    @EnumValue
    @JsonValue
    private final String code;
    private final String description;

    @Override
    public String getValue() {
        return this.code;
    }

    @Override
    public String getDesc() {
        return this.description;
    }

    public static ApplicationType fromCode(String code) {
        for (ApplicationType value : values()) {
            if (value.getCode().equals(code)) {
                return value;
            }
        }
        return DEVICE_ALLOCATION;
    }
}