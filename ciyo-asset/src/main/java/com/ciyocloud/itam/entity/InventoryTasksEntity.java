package com.ciyocloud.itam.entity;

import com.alibaba.excel.annotation.ExcelIgnoreUnannotated;
import com.baomidou.mybatisplus.annotation.*;
import com.ciyocloud.common.entity.SysBaseEntity;
import com.ciyocloud.itam.enums.InventoryStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDateTime;

/**
 * 盘点任务对象 itam_inventory
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("itam_inventory")
@ExcelIgnoreUnannotated
public class InventoryTasksEntity extends SysBaseEntity {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id")
    private Long id;

    /**
     * 盘点任务编号
     */
    @TableField("task_no")
    private String taskNo;

    /**
     * 盘点任务名称
     */
    @NotNull(message = "盘点任务名称不能为空")
    private String name;

    /**
     * 部门 ID
     */
    @NotNull(message = "部门 ID不能为空")
    @TableField("dept_id")
    private Long deptId;

    /**
     * 创建人
     */
    @TableField("creator_id")
    private Long creatorId;

    /**
     * 状态
     */
    private InventoryStatus status;

    /**
     * 盘点日期
     */
    @TableField("inventory_date")
    private LocalDateTime inventoryDate;

    /**
     * 完成时间
     */
    @TableField("complete_time")
    private LocalDateTime completeTime;

    /**
     * 备注
     */
    @TableField("note")
    private String remark;

    @TableLogic
    @TableField(fill = FieldFill.INSERT)
    private Integer deleted;
}