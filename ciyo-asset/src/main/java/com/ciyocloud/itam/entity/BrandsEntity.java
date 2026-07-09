package com.ciyocloud.itam.entity;

import com.alibaba.excel.annotation.ExcelIgnoreUnannotated;
import com.alibaba.excel.annotation.ExcelProperty;
import com.baomidou.mybatisplus.annotation.*;
import com.ciyocloud.common.entity.SysBaseEntity;
import com.ciyocloud.excel.annotation.ExcelPropertyType;
import com.ciyocloud.excel.annotation.ExcelSample;
import com.ciyocloud.excel.annotation.ExcelTemplate;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 品牌对象 itam_brands
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("itam_brands")
@ExcelIgnoreUnannotated
@ExcelTemplate(code = "brand", sheetName = "品牌导入模板")
public class BrandsEntity extends SysBaseEntity {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id")
    @ExcelProperty(value = "品牌ID")
    @ExcelPropertyType(type = ExcelPropertyType.TypeEnum.EXPORT)
    private Long id;

    @NotBlank(message = "品牌名称不能为空")
    @ExcelProperty(value = "品牌名称")
    @ExcelPropertyType(type = ExcelPropertyType.TypeEnum.ALL)
    @ExcelSample("金士顿")
    private String name;

    @ExcelProperty(value = "备注")
    @ExcelPropertyType(type = ExcelPropertyType.TypeEnum.ALL)
    @TableField("description")
    private String remark;

    @TableLogic
    @TableField(fill = FieldFill.INSERT)
    private Integer deleted;
}