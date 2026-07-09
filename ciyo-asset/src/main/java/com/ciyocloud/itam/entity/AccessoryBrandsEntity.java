package com.ciyocloud.itam.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.ciyocloud.common.entity.SysBaseEntity;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 配件品牌关联对象 itam_accessory_brands
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("itam_accessory_brands")
public class AccessoryBrandsEntity extends SysBaseEntity {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id")
    private Long id;

    @NotNull(message = "配件ID不能为空")
    @TableField("accessory_id")
    private Long accessoryId;

    @NotNull(message = "品牌ID不能为空")
    @TableField("brand_id")
    private Long brandId;

    @TableLogic
    @TableField(fill = FieldFill.INSERT)
    private Integer deleted;
}