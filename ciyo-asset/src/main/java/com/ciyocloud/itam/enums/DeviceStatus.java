package com.ciyocloud.itam.enums;

import com.baomidou.mybatisplus.annotation.EnumValue;
import com.ciyocloud.common.entity.IDictEnum;
import com.fasterxml.jackson.annotation.JsonValue;
import lombok.AllArgsConstructor;
import lombok.Getter;

/**
 * 设备状态枚举
 */
@Getter
@AllArgsConstructor
public enum DeviceStatus implements IDictEnum<String> {

    IN_STOCK("in_stock", "在库"),

    USING("using", "使用中"),

    MAINTENANCE("maintenance", "维修中"),

    FAULT("fault", "故障"),

    SCRAPPED("scrapped", "已报废");

    @EnumValue
    @JsonValue
    private final String code;
    private final String info;

    @Override
    public String getValue() {
        return this.code;
    }

    @Override
    public String getDesc() {
        return this.info;
    }
}