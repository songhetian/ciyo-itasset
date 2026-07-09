package com.ciyocloud.itam.enums;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public enum UpgradeOperationType {
    ADD("ADD", "添加"),
    REPLACE("REPLACE", "替换"),
    REMOVE("REMOVE", "移除");

    private final String code;
    private final String description;
}
