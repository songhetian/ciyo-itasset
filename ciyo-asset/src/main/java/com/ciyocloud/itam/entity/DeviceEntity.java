package com.ciyocloud.itam.entity;

import com.alibaba.excel.annotation.ExcelIgnoreUnannotated;
import com.alibaba.excel.annotation.ExcelProperty;
import com.baomidou.mybatisplus.annotation.*;
import com.ciyocloud.common.entity.SysBaseEntity;
import com.ciyocloud.excel.annotation.ExcelPropertyType;
import com.ciyocloud.excel.annotation.ExcelSample;
import com.ciyocloud.excel.annotation.ExcelTemplate;
import com.ciyocloud.excel.convert.DictEnumConvert;
import com.ciyocloud.excel.core.EnumSampleProvider;
import com.ciyocloud.itam.enums.DeviceStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDate;

/**
 * 设备管理对象 itam_device
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("itam_device")
@ExcelIgnoreUnannotated
@ExcelTemplate(code = "device", sheetName = "设备导入模板")
public class DeviceEntity extends SysBaseEntity {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id")
    @ExcelProperty(value = "设备ID")
    @ExcelPropertyType(type = ExcelPropertyType.TypeEnum.EXPORT)
    private Long id;

    @NotNull(message = "关联型号 ID不能为空")
    @ExcelProperty(value = "关联型号ID")
    @ExcelPropertyType(type = ExcelPropertyType.TypeEnum.EXPORT)
    private Long modelId;

    @ExcelProperty(value = "分类ID")
    @ExcelPropertyType(type = ExcelPropertyType.TypeEnum.EXPORT)
    private Long categoryId;

    @NotNull(message = "设备状态不能为空")
    @ExcelProperty(value = "设备状态", converter = DictEnumConvert.class)
    @ExcelPropertyType(type = ExcelPropertyType.TypeEnum.ALL)
    @ExcelSample(provider = EnumSampleProvider.class)
    private DeviceStatus assetsStatus;

    @TableField("serial_number")
    @ExcelProperty(value = "序列号")
    @ExcelPropertyType(type = ExcelPropertyType.TypeEnum.ALL)
    @ExcelSample("SN123456789")
    private String serial;

    @ExcelProperty(value = "设备编号/资产编号")
    @ExcelPropertyType(type = ExcelPropertyType.TypeEnum.ALL)
    @ExcelSample("DEV-2026-001")
    private String deviceNo;

    @ExcelProperty(value = "设备名称")
    @ExcelPropertyType(type = ExcelPropertyType.TypeEnum.ALL)
    @ExcelSample("张三的笔记本")
    private String name;

    @ExcelProperty(value = "购买日期")
    @ExcelPropertyType(type = ExcelPropertyType.TypeEnum.ALL)
    @ExcelSample("2026-01-15")
    private LocalDate purchaseDate;

    @ExcelProperty(value = "过保日期")
    @ExcelPropertyType(type = ExcelPropertyType.TypeEnum.ALL)
    @ExcelSample("2029-01-15")
    private LocalDate warrantyDate;

    @ExcelProperty(value = "描述")
    @ExcelPropertyType(type = ExcelPropertyType.TypeEnum.ALL)
    @ExcelSample("员工办公设备")
    private String description;

    @ExcelProperty(value = "分配给谁ID")
    @ExcelPropertyType(type = ExcelPropertyType.TypeEnum.EXPORT)
    private Long assignedTo;

    @TableField("dept_id")
    @ExcelProperty(value = "部门ID")
    @ExcelPropertyType(type = ExcelPropertyType.TypeEnum.EXPORT)
    private Long deptId;

    @TableLogic
    @TableField(fill = FieldFill.INSERT)
    private Integer deleted;
}