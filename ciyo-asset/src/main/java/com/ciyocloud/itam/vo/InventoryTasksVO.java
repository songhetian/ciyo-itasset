package com.ciyocloud.itam.vo;

import com.ciyocloud.itam.entity.InventoryTasksEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
public class InventoryTasksVO extends InventoryTasksEntity {
    private String deptName;
    private String creatorName;
    private Integer totalCount;
    private Integer checkedCount;
    private Integer normalCount;
    private Integer shortageCount;
    private Integer surplusCount;
}