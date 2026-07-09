package com.ciyocloud.itam.controller;

import cn.dev33.satoken.annotation.SaCheckPermission;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.ciyocloud.common.entity.request.PageRequest;
import com.ciyocloud.common.entity.vo.PageResultVO;
import com.ciyocloud.common.util.Result;
import com.ciyocloud.common.util.SecurityUtils;
import com.ciyocloud.itam.entity.ApplicationsEntity;
import com.ciyocloud.itam.service.ApplicationsService;
import com.ciyocloud.itam.vo.ApplicationsVO;
import com.ciyocloud.oplog.annotation.Log;
import com.ciyocloud.oplog.enums.BusinessType;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/itam/apply")
@RequiredArgsConstructor
public class ApplicationsController {

    private final ApplicationsService applicationsService;

    @SaCheckPermission("itam:apply:page")
    @GetMapping("/page")
    public Result<PageResultVO<ApplicationsVO>> queryPage(PageRequest page, ApplicationsEntity query) {
        Page<ApplicationsEntity> mpPage = page.toMpPage();
        return Result.success(new PageResultVO<>(applicationsService.queryPageVo(mpPage, query)));
    }

    @SaCheckPermission("itam:apply:query")
    @GetMapping("/{id}")
    public Result<ApplicationsEntity> getInfo(@PathVariable Long id) {
        return Result.success(applicationsService.getById(id));
    }

    @SaCheckPermission("itam:apply:add")
    @Log(title = "申请", businessType = BusinessType.INSERT)
    @PostMapping("/add")
    public Result<Boolean> add(@Valid @RequestBody ApplicationsEntity application) {
        if (application.getApplicantId() == null) {
            application.setApplicantId(SecurityUtils.getUserId());
        }
        return Result.success(applicationsService.save(application));
    }

    @SaCheckPermission("itam:apply:approve")
    @Log(title = "申请", businessType = BusinessType.UPDATE)
    @PostMapping("/approve/{id}")
    public Result<Boolean> approve(@PathVariable Long id, @RequestParam(required = false) String remark) {
        return Result.success(applicationsService.approve(id, SecurityUtils.getUserId(), remark));
    }

    @SaCheckPermission("itam:apply:approve")
    @Log(title = "申请", businessType = BusinessType.UPDATE)
    @PostMapping("/reject/{id}")
    public Result<Boolean> reject(@PathVariable Long id, @RequestParam(required = false) String remark) {
        return Result.success(applicationsService.reject(id, SecurityUtils.getUserId(), remark));
    }
}