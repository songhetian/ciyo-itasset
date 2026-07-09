package com.ciyocloud.itam.controller;

import com.ciyocloud.common.util.Result;
import com.ciyocloud.itam.service.AssetsReportService;
import com.ciyocloud.itam.vo.AssetsSummaryVO;
import lombok.RequiredArgsConstructor;
import cn.dev33.satoken.annotation.SaCheckPermission;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 资产报表统计
 *
 * @author codeck
 * @since 2026-01-01
 */
@RequiredArgsConstructor
@RestController
@RequestMapping("/itam/reports")
public class AssetsReportController {

    private final AssetsReportService assetsReportService;

    /**
     * 获取资产指标统计摘要
     */
    @SaCheckPermission("itam:reports:query")
    @GetMapping("/summary")
    public Result<AssetsSummaryVO> getAssetsSummary() {
        return Result.success(assetsReportService.getAssetsSummary());
    }
}
