package com.ciyocloud.itam.entity;

import com.alibaba.excel.annotation.ExcelIgnoreUnannotated;
import com.alibaba.excel.annotation.ExcelProperty;
import com.baomidou.mybatisplus.annotation.*;
import com.ciyocloud.common.entity.SysBaseEntity;
import com.ciyocloud.excel.annotation.ExcelPropertyType;
import com.ciyocloud.excel.annotation.ExcelSample;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDate;

/**
 * 配件对象 itam_accessories
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("itam_accessories")
@ExcelIgnoreUnannotated
public class AccessoriesEntity extends SysBaseEntity {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id")
    @ExcelProperty(value = "配件ID")
    @ExcelPropertyType(type = ExcelPropertyType.TypeEnum.EXPORT)
    private Long id;

    @NotBlank(message = "配件名称不能为空")
    @ExcelProperty(value = "配件名称")
    @ExcelPropertyType(type = ExcelPropertyType.TypeEnum.ALL)
    @ExcelSample("金士顿 DDR4 8GB 内存条")
    private String name;

    @ExcelProperty(value = "资产编号")
    @ExcelPropertyType(type = ExcelPropertyType.TypeEnum.ALL)
    @ExcelSample("ACC-2024-001")
    private String assetNumber;

    @NotNull(message = "分类 ID不能为空")
    @ExcelProperty(value = "分类ID")
    @ExcelPropertyType(type = ExcelPropertyType.TypeEnum.EXPORT)
    private Long categoryId;

    @ExcelProperty(value = "规格")
    @ExcelPropertyType(type = ExcelPropertyType.TypeEnum.ALL)
    @ExcelSample("DDR4-3200 8GB")
    private String specifications;

    @NotNull(message = "数量不能为空")
    @ExcelProperty(value = "数量")
    @ExcelPropertyType(type = ExcelPropertyType.TypeEnum.ALL)
    @ExcelSample("5")
    private Integer quantity;

    @ExcelProperty(value = "最小库存预警")
    @ExcelPropertyType(type = ExcelPropertyType.TypeEnum.ALL)
    @ExcelSample("2")
    private Integer minQuantity;

    @ExcelProperty(value = "过保日期")
    @ExcelPropertyType(type = ExcelPropertyType.TypeEnum.ALL)
    @ExcelSample("2027-01-15")
    private LocalDate warrantyExpirationDate;

    @ExcelProperty(value = "配件序列号")
    @ExcelPropertyType(type = ExcelPropertyType.TypeEnum.ALL)
    @ExcelSample("KVR32N22S8-8")
    private String serialNumber;

    @ExcelProperty(value = "描述")
    @ExcelPropertyType(type = ExcelPropertyType.TypeEnum.ALL)
    @ExcelSample("用于服务器内存扩展")
    private String description;

    @TableLogic
    @TableField(fill = FieldFill.INSERT)
    private Integer deleted;
}