package com.ciyocloud.itam.enums;

import com.baomidou.mybatisplus.annotation.EnumValue;
import com.ciyocloud.common.entity.IDictEnum;
import com.fasterxml.jackson.annotation.JsonValue;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public enum FaultStatus implements IDictEnum<String> {
    REPORTED("reported", "已上报"),
    PROCESSING("processing", "处理中"),
    RESOLVED("resolved", "已解决"),
    CLOSED("closed", "已关闭");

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
}