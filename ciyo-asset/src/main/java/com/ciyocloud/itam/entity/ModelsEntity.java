package com.ciyocloud.itam.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.ciyocloud.common.entity.SysBaseEntity;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 型号对象 itam_models
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("itam_models")
public class ModelsEntity extends SysBaseEntity {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id")
    private Long id;

    @NotBlank(message = "型号名称不能为空")
    private String name;

    @NotNull(message = "分类 ID不能为空")
    private Long categoryId;

    @TableField("model_number")
    private String modelNumber;

    @TableLogic
    @TableField(fill = FieldFill.INSERT)
    private Integer deleted;
}