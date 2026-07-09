package com.ciyocloud.itam.controller;

import cn.dev33.satoken.annotation.SaCheckPermission;
import com.ciyocloud.common.entity.request.PageRequest;
import com.ciyocloud.common.entity.vo.PageResultVO;
import com.ciyocloud.common.util.Result;
import com.ciyocloud.common.util.SecurityUtils;
import com.ciyocloud.itam.entity.InventoryTasksEntity;
import com.ciyocloud.itam.enums.InventoryResult;
import com.ciyocloud.itam.service.InventoryTasksService;
import com.ciyocloud.itam.vo.InventoryDetailVO;
import com.ciyocloud.itam.vo.InventoryTasksVO;
import com.ciyocloud.oplog.annotation.Log;
import com.ciyocloud.oplog.enums.BusinessType;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/itam/inventory")
@RequiredArgsConstructor
public class InventoryTasksController {

    private final InventoryTasksService inventoryTasksService;

    @SaCheckPermission("itam:inventory:page")
    @GetMapping("/page")
    public Result<PageResultVO<InventoryTasksVO>> queryPage(PageRequest page, InventoryTasksEntity query) {
        return Result.success(new PageResultVO<>(inventoryTasksService.queryPageVo(page.toMpPage(), query)));
    }

    @SaCheckPermission("itam:inventory:query")
    @GetMapping("/{id}")
    public Result<InventoryTasksEntity> getInfo(@PathVariable Long id) {
        return Result.success(inventoryTasksService.getById(id));
    }

    @SaCheckPermission("itam:inventory:add")
    @Log(title = "盘点", businessType = BusinessType.INSERT)
    @PostMapping("/add")
    public Result<Boolean> add(@Valid @RequestBody InventoryTasksEntity task) {
        if (task.getCreatorId() == null) {
            task.setCreatorId(SecurityUtils.getUserId());
        }
        return Result.success(inventoryTasksService.save(task));
    }

    @SaCheckPermission("itam:inventory:handle")
    @Log(title = "盘点", businessType = BusinessType.UPDATE)
    @PostMapping("/start/{id}")
    public Result<Boolean> start(@PathVariable Long id) {
        return Result.success(inventoryTasksService.start(id));
    }

    @SaCheckPermission("itam:inventory:check")
    @Log(title = "盘点", businessType = BusinessType.UPDATE)
    @PostMapping("/check")
    public Result<Boolean> check(@RequestParam Long taskId,
                                  @RequestParam Long deviceId,
                                  @RequestParam InventoryResult result,
                                  @RequestParam(required = false) String remark) {
        return Result.success(inventoryTasksService.check(taskId, deviceId, result, remark));
    }

    @SaCheckPermission("itam:inventory:handle")
    @Log(title = "盘点", businessType = BusinessType.UPDATE)
    @PostMapping("/complete/{id}")
    public Result<Boolean> complete(@PathVariable Long id) {
        return Result.success(inventoryTasksService.complete(id));
    }

    @SaCheckPermission("itam:inventory:query")
    @GetMapping("/details/{taskId}")
    public Result<PageResultVO<InventoryDetailVO>> queryDetails(@PathVariable Long taskId, PageRequest page) {
        return Result.success(new PageResultVO<>(inventoryTasksService.queryDetailPage(taskId, page.getCurrent(), page.getSize())));
    }
}