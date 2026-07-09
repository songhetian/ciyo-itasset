package com.ciyocloud.itam.enums;

import com.baomidou.mybatisplus.annotation.EnumValue;
import com.ciyocloud.common.entity.IDictEnum;
import com.fasterxml.jackson.annotation.JsonValue;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public enum InventoryResult implements IDictEnum<String> {
    PENDING("pending", "待盘点"),
    NORMAL("normal", "正常"),
    SHORTAGE("shortage", "盘亏"),
    SURPLUS("surplus", "盘盈"),
    LOST("lost", "丢失"),
    DAMAGED("damaged", "损坏"),
    SCRAPPED("scrapped", "报废");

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

    public static InventoryResult fromCode(String code) {
        for (InventoryResult value : values()) {
            if (value.getCode().equals(code)) {
                return value;
            }
        }
        return NORMAL;
    }
}