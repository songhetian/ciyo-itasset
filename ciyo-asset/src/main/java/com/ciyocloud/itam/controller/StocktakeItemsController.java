package com.ciyocloud.itam.controller;

import com.ciyocloud.common.entity.request.PageRequest;
import com.ciyocloud.common.entity.vo.PageResultVO;
import com.ciyocloud.common.util.Result;
import com.ciyocloud.common.util.SecurityUtils;
import com.ciyocloud.itam.entity.InventoryDetailsEntity;
import com.ciyocloud.itam.enums.InventoryResult;
import com.ciyocloud.itam.service.InventoryTasksService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;

@RestController
@RequestMapping("/itam/stocktake-items")
@RequiredArgsConstructor
public class StocktakeItemsController {

    private final InventoryTasksService inventoryTasksService;

    @GetMapping("/page")
    public Result<PageResultVO<InventoryDetailsEntity>> queryPage(PageRequest page,
                                                                  @RequestParam(required = false) Long assetId) {
        return Result.success(new PageResultVO<>(inventoryTasksService.queryStocktakePage(page.toMpPage(), assetId)));
    }

    @PutMapping("/{id}")
    public Result<Boolean> update(@PathVariable Long id,
                                   @RequestBody StocktakeUpdateReq req) {
        InventoryDetailsEntity detail = new InventoryDetailsEntity();
        detail.setId(id);
        detail.setResult(InventoryResult.fromCode(req.getStatus()));
        detail.setRemark(req.getNote());
        detail.setCheckerId(SecurityUtils.getUserId());
        detail.setCheckTime(LocalDateTime.now());
        return Result.success(inventoryTasksService.updateDetail(detail));
    }

    public static class StocktakeUpdateReq {
        private String status;
        private String note;

        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public String getNote() { return note; }
        public void setNote(String note) { this.note = note; }
    }
}
