package com.ciyocloud.itam.vo;

import com.alibaba.excel.annotation.ExcelIgnoreUnannotated;
import com.alibaba.excel.annotation.ExcelProperty;
import com.ciyocloud.itam.entity.AllocationsEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 资源分配/领用明细VO
 */
@Data
@EqualsAndHashCode(callSuper = true)
@ExcelIgnoreUnannotated
public class AllocationsVO extends AllocationsEntity {

    @ExcelProperty(value = "资源名称")
    private String itemName;

    @ExcelProperty(value = "资源类型描述")
    private String itemTypeDesc;

    @ExcelProperty(value = "归属者名称")
    private String ownerName;

    @ExcelProperty(value = "归属类型描述")
    private String ownerTypeDesc;

    @ExcelProperty(value = "状态描述")
    private String statusDesc;
}

