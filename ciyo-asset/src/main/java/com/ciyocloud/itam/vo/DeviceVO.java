package com.ciyocloud.itam.vo;

import com.alibaba.excel.annotation.ExcelIgnoreUnannotated;
import com.alibaba.excel.annotation.ExcelProperty;
import com.ciyocloud.excel.annotation.ExcelPropertyType;
import com.ciyocloud.excel.annotation.ExcelSample;
import com.ciyocloud.itam.entity.DeviceEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 设备管理VO
 */
@Data
@EqualsAndHashCode(callSuper = true)
@ExcelIgnoreUnannotated
public class DeviceVO extends DeviceEntity {

    @ExcelProperty(value = "型号名称")
    @ExcelPropertyType(type = ExcelPropertyType.TypeEnum.ALL)
    @ExcelSample("ThinkPad X1 Carbon")
    private String modelName;

    @ExcelProperty(value = "分配给谁名称")
    @ExcelPropertyType(type = ExcelPropertyType.TypeEnum.EXPORT)
    @ExcelSample("张三")
    private String assignedToName;
}