package com.ciyocloud.itam.controller;

import cn.dev33.satoken.annotation.SaCheckPermission;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.ciyocloud.common.entity.request.PageRequest;
import com.ciyocloud.common.entity.vo.PageResultVO;
import com.ciyocloud.common.util.Result;
import com.ciyocloud.common.util.SecurityUtils;
import com.ciyocloud.itam.entity.FaultsEntity;
import com.ciyocloud.itam.service.FaultsService;
import com.ciyocloud.itam.vo.FaultsVO;
import com.ciyocloud.oplog.annotation.Log;
import com.ciyocloud.oplog.enums.BusinessType;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/itam/fault")
@RequiredArgsConstructor
public class FaultsController {

    private final FaultsService faultsService;

    @SaCheckPermission("itam:fault:page")
    @GetMapping("/page")
    public Result<PageResultVO<FaultsVO>> queryPage(PageRequest page, FaultsEntity query) {
        return Result.success(new PageResultVO<>(faultsService.queryPageVo(page.toMpPage(), query)));
    }

    @SaCheckPermission("itam:fault:query")
    @GetMapping("/{id}")
    public Result<FaultsEntity> getInfo(@PathVariable Long id) {
        return Result.success(faultsService.getById(id));
    }

    @SaCheckPermission("itam:fault:add")
    @Log(title = "故障", businessType = BusinessType.INSERT)
    @PostMapping("/add")
    public Result<Boolean> add(@Valid @RequestBody FaultsEntity fault) {
        if (fault.getReporterId() == null) {
            fault.setReporterId(SecurityUtils.getUserId());
        }
        return Result.success(faultsService.save(fault));
    }

    @SaCheckPermission("itam:fault:handle")
    @Log(title = "故障", businessType = BusinessType.UPDATE)
    @PostMapping("/handle/{id}")
    public Result<Boolean> handle(@PathVariable Long id, @RequestParam String result) {
        return Result.success(faultsService.handle(id, SecurityUtils.getUserId(), result));
    }

    @SaCheckPermission("itam:fault:close")
    @Log(title = "故障", businessType = BusinessType.UPDATE)
    @PostMapping("/close/{id}")
    public Result<Boolean> close(@PathVariable Long id) {
        return Result.success(faultsService.close(id));
    }
}