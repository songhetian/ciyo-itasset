package com.ciyocloud.itam.enums;

import com.baomidou.mybatisplus.annotation.EnumValue;
import com.ciyocloud.common.entity.IDictEnum;
import com.fasterxml.jackson.annotation.JsonValue;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public enum RepairStatus implements IDictEnum<String> {
    PENDING("pending", "待处理"),
    IN_PROGRESS("in_progress", "维修中"),
    COMPLETED("completed", "已完成"),
    CANCELLED("cancelled", "已取消");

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