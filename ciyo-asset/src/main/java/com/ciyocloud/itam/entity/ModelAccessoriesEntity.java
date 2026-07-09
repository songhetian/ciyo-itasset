package com.ciyocloud.itam.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.ciyocloud.common.entity.SysBaseEntity;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 型号配件关联对象 itam_model_accessories
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("itam_model_accessories")
public class ModelAccessoriesEntity extends SysBaseEntity {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id")
    private Long id;

    @NotNull(message = "型号ID不能为空")
    @TableField("model_id")
    private Long modelId;

    @NotNull(message = "配件ID不能为空")
    @TableField("accessory_id")
    private Long accessoryId;

    @TableField("quantity")
    private Integer quantity;

    @TableLogic
    @TableField(fill = FieldFill.INSERT)
    private Integer deleted;
}