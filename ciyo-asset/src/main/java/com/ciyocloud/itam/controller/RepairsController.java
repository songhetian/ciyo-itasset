package com.ciyocloud.itam.controller;

import cn.dev33.satoken.annotation.SaCheckPermission;
import com.ciyocloud.common.entity.request.PageRequest;
import com.ciyocloud.common.entity.vo.PageResultVO;
import com.ciyocloud.common.util.Result;
import com.ciyocloud.common.util.SecurityUtils;
import com.ciyocloud.itam.entity.RepairsEntity;
import com.ciyocloud.itam.service.RepairsService;
import com.ciyocloud.itam.vo.RepairsVO;
import com.ciyocloud.oplog.annotation.Log;
import com.ciyocloud.oplog.enums.BusinessType;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;

@RestController
@RequestMapping("/itam/repair")
@RequiredArgsConstructor
public class RepairsController {

    private final RepairsService repairsService;

    @SaCheckPermission("itam:repair:page")
    @GetMapping("/page")
    public Result<PageResultVO<RepairsVO>> queryPage(PageRequest page, RepairsEntity query) {
        return Result.success(new PageResultVO<>(repairsService.queryPageVo(page.toMpPage(), query)));
    }

    @SaCheckPermission("itam:repair:query")
    @GetMapping("/{id}")
    public Result<RepairsEntity> getInfo(@PathVariable Long id) {
        return Result.success(repairsService.getById(id));
    }

    @SaCheckPermission("itam:repair:add")
    @Log(title = "维修", businessType = BusinessType.INSERT)
    @PostMapping("/add")
    public Result<Boolean> add(@Valid @RequestBody RepairsEntity repair) {
        if (repair.getApplicantId() == null) {
            repair.setApplicantId(SecurityUtils.getUserId());
        }
        return Result.success(repairsService.save(repair));
    }

    @SaCheckPermission("itam:repair:handle")
    @Log(title = "维修", businessType = BusinessType.UPDATE)
    @PostMapping("/start/{id}")
    public Result<Boolean> start(@PathVariable Long id) {
        return Result.success(repairsService.start(id, SecurityUtils.getUserId()));
    }

    @SaCheckPermission("itam:repair:handle")
    @Log(title = "维修", businessType = BusinessType.UPDATE)
    @PostMapping("/complete/{id}")
    public Result<Boolean> complete(@PathVariable Long id,
                                    @RequestParam(required = false) BigDecimal cost,
                                    @RequestParam(required = false) String resultDesc) {
        return Result.success(repairsService.complete(id, cost, resultDesc));
    }
}