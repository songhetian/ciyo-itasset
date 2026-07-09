package com.ciyocloud.itam.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.ciyocloud.common.entity.SysBaseEntity;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 设备升级记录对象 itam_device_upgrades
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("itam_device_upgrades")
public class DeviceUpgradesEntity extends SysBaseEntity {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id")
    private Long id;

    @NotNull(message = "设备ID不能为空")
    @TableField("device_id")
    private Long deviceId;

    @NotNull(message = "配件ID不能为空")
    @TableField("accessory_id")
    private Long accessoryId;

    @NotNull(message = "操作类型不能为空")
    @TableField("operation_type")
    private String operationType;

    @TableField("original_accessory_id")
    private Long originalAccessoryId;

    @TableField("quantity")
    private Integer quantity;

    @TableField("note")
    private String note;

    @TableLogic
    @TableField(fill = FieldFill.INSERT)
    private Integer deleted;
}