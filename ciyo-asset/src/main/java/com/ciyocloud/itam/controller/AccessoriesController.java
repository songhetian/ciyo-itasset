package com.ciyocloud.itam.controller;

import cn.dev33.satoken.annotation.SaCheckPermission;
import cn.hutool.core.thread.ThreadUtil;
import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.ciyocloud.common.entity.request.PageRequest;
import com.ciyocloud.common.entity.vo.PageResultVO;
import com.ciyocloud.common.util.QueryWrapperUtils;
import com.ciyocloud.common.util.Result;
import com.ciyocloud.common.util.SecurityUtils;
import com.ciyocloud.common.validator.ValidatorUtils;
import com.ciyocloud.common.validator.group.AddGroup;
import com.ciyocloud.common.validator.group.UpdateGroup;
import com.ciyocloud.excel.util.ExcelUtils;
import com.ciyocloud.itam.entity.AccessoriesEntity;
import com.ciyocloud.itam.entity.AllocationsEntity;
import com.ciyocloud.itam.enums.AssetType;
import com.ciyocloud.itam.req.AccessoriesPageReq;
import com.ciyocloud.itam.req.AllocationsPageReq;
import com.ciyocloud.itam.service.AccessoriesService;
import com.ciyocloud.itam.service.AllocationsService;
import com.ciyocloud.itam.vo.AccessoriesVO;
import com.ciyocloud.itam.vo.AllocationsVO;
import com.ciyocloud.oplog.annotation.Log;
import com.ciyocloud.oplog.enums.BusinessType;
import com.ciyocloud.itam.entity.FaultsEntity;
import com.ciyocloud.itam.enums.FaultStatus;
import com.ciyocloud.itam.service.FaultsService;
import com.ciyocloud.itam.util.AssetCodeUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RequiredArgsConstructor
@Slf4j
@RestController
@RequestMapping("/itam/accessories")
public class AccessoriesController {

    private final AccessoriesService accessoriesService;
    private final AllocationsService allocationsService;
    private final FaultsService faultsService;
    private final AssetCodeUtils assetCodeUtils;

    @SaCheckPermission("itam:accessories:page")
    @GetMapping("/page")
    public Result<PageResultVO<AccessoriesVO>> queryPage(PageRequest page, AccessoriesPageReq req) {
        return Result.success(new PageResultVO<>(accessoriesService.queryPage(page, req)));
    }

    @SaCheckPermission("itam:accessories:page")
    @GetMapping("/list")
    public Result<List<AccessoriesVO>> list(AccessoriesPageReq req) {
        return Result.success(accessoriesService.queryListVo(QueryWrapperUtils.toSimpleQuery(req, AccessoriesEntity.class)));
    }

    @SaCheckPermission("itam:accessories:export")
    @Log(title = "配件", businessType = BusinessType.EXPORT)
    @GetMapping("/export")
    public void export(AccessoriesPageReq req) {
        List<AccessoriesVO> list = accessoriesService.queryListVo(QueryWrapperUtils.toSimpleQuery(req, AccessoriesEntity.class));
        ExcelUtils.exportExcel(list, "配件数据", AccessoriesVO.class);
    }

    @SaCheckPermission("itam:accessories:query")
    @GetMapping(value = "/{id:\\d+}")
    public Result<AccessoriesEntity> getInfo(@PathVariable("id") Long id) {
        return Result.success(accessoriesService.getById(id));
    }

    @SaCheckPermission("itam:accessories:add")
    @Log(title = "配件", businessType = BusinessType.INSERT)
    @PostMapping("/add")
    public Result<Boolean> add(@Validated(AddGroup.class) @RequestBody AccessoriesEntity accessories) {
        ValidatorUtils.validateEntity(accessories, AddGroup.class);
        return Result.success(accessoriesService.save(accessories));
    }

    @SaCheckPermission("itam:accessories:update")
    @Log(title = "配件", businessType = BusinessType.UPDATE)
    @PostMapping("/update")
    public Result<Boolean> update(@RequestBody AccessoriesEntity accessories) {
        ValidatorUtils.validateEntity(accessories, UpdateGroup.class);
        return Result.success(accessoriesService.updateById(accessories));
    }

    @SaCheckPermission("itam:accessories:delete")
    @Log(title = "配件", businessType = BusinessType.DELETE)
    @PostMapping("/delete/{ids}")
    public Result<Boolean> delete(@PathVariable List<Long> ids) {
        return Result.success(accessoriesService.removeAccessoriesByIds(ids));
    }

    @SaCheckPermission("itam:accessories:update")
    @Log(title = "配件", businessType = BusinessType.UPDATE)
    @PostMapping("/allocate")
    public Result<Boolean> allocate(@RequestBody AllocationsEntity allocations) {
        allocations.setItemType(AssetType.ACCESSORY);
        return Result.success(allocationsService.allocate(allocations));
    }

    @SaCheckPermission("itam:accessories:update")
    @Log(title = "配件", businessType = BusinessType.UPDATE)
    @PostMapping("/deallocate/{id}")
    public Result<Boolean> deallocate(@PathVariable("id") Long id) {
        return Result.success(allocationsService.deallocate(id));
    }

    @SaCheckPermission("itam:accessories:page")
    @GetMapping("/allocation/page")
    public Result<PageResultVO<AllocationsVO>> queryAllocationPage(PageRequest page, AllocationsPageReq req) {
        if (req == null) {
            req = new AllocationsPageReq();
        }
        req.setItemType(AssetType.ACCESSORY);
        return Result.success(new PageResultVO<>(allocationsService.queryPageVo(page.toMpPage(), req)));
    }

    @GetMapping("/stats/summary")
    @SaCheckPermission("itam:accessories:page")
    public Result<Map<String, Object>> getSummaryStats() {
        return Result.success(accessoriesService.getSummaryStats());
    }

    @SaCheckPermission("itam:accessories:import")
    @Log(title = "配件数据导入", businessType = BusinessType.IMPORT)
    @PostMapping("/importData")
    public Result<String> importData(MultipartFile file, @RequestParam String progressKey) throws Exception {
        Long userId = SecurityUtils.getUserId();
        ThreadUtil.execute(() -> {
            try (var inputStream = new ByteArrayInputStream(file.getBytes())) {
                accessoriesService.importData(inputStream, file.getOriginalFilename(), progressKey, userId);
            } catch (IOException e) {
                log.error("异步导入配件失败", e);
            }
        });
        return Result.success();
    }

    @PostMapping("/report")
    public Result<Boolean> reportException(@RequestBody ExceptionReportReq req) {
        FaultsEntity fault = new FaultsEntity();
        fault.setFaultNo(assetCodeUtils.generateWithFormat(AssetCodeUtils.PREFIX_FAULT));
        fault.setAssetType(AssetType.ACCESSORY.name());
        fault.setAssetId(req.getAssetId());
        fault.setFailureName(req.getFailureName());
        fault.setFailureDate(req.getFailureDate());
        fault.setDescription(req.getFailureDescription());
        fault.setReporterId(SecurityUtils.getUserId());
        fault.setReportTime(LocalDateTime.now());
        fault.setStatus(FaultStatus.REPORTED);
        return Result.success(faultsService.save(fault));
    }

    public static class ExceptionReportReq {
        private Long assetId;
        private String failureName;
        private String failureDate;
        private String failureDescription;

        public Long getAssetId() { return assetId; }
        public void setAssetId(Long assetId) { this.assetId = assetId; }
        public String getFailureName() { return failureName; }
        public void setFailureName(String failureName) { this.failureName = failureName; }
        public String getFailureDate() { return failureDate; }
        public void setFailureDate(String failureDate) { this.failureDate = failureDate; }
        public String getFailureDescription() { return failureDescription; }
        public void setFailureDescription(String failureDescription) { this.failureDescription = failureDescription; }
    }

}
