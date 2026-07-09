package com.ciyocloud.itam.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.ciyocloud.common.entity.SysBaseEntity;
import com.ciyocloud.itam.enums.InventoryResult;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDateTime;

/**
 * 盘点明细对象 itam_inventory_items
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("itam_inventory_items")
public class InventoryDetailsEntity extends SysBaseEntity {

    @TableId(value = "id")
    private Long id;

    @TableField("inventory_id")
    private Long taskId;

    @TableField("device_id")
    private Long deviceId;

    private InventoryResult result;

    @TableField("check_time")
    private LocalDateTime checkTime;

    @TableField("checker_id")
    private Long checkerId;

    @TableField("note")
    private String remark;

    @TableLogic
    @TableField(fill = FieldFill.INSERT)
    private Integer deleted;
}
