package com.ciyocloud.itam.controller;

import cn.dev33.satoken.annotation.SaCheckPermission;
import cn.hutool.core.thread.ThreadUtil;
import cn.hutool.core.util.StrUtil;
import com.ciyocloud.common.exception.BusinessException;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.ciyocloud.common.entity.request.IdListRequest;
import com.ciyocloud.common.entity.request.PageRequest;
import com.ciyocloud.common.entity.vo.PageResultVO;
import com.ciyocloud.common.util.Result;
import com.ciyocloud.common.util.SecurityUtils;
import com.ciyocloud.common.validator.ValidatorUtils;
import com.ciyocloud.common.validator.group.AddGroup;
import com.ciyocloud.common.validator.group.UpdateGroup;
import com.ciyocloud.excel.util.ExcelUtils;
import com.ciyocloud.itam.entity.AllocationsEntity;
import com.ciyocloud.itam.entity.DeviceEntity;
import com.ciyocloud.itam.enums.AssetType;
import com.ciyocloud.itam.enums.DeviceStatus;
import com.ciyocloud.itam.req.AllocationsPageReq;
import com.ciyocloud.itam.req.DevicePageReq;
import com.ciyocloud.itam.service.AllocationsService;
import com.ciyocloud.itam.service.DeviceDetailService;
import com.ciyocloud.itam.service.DevicePrintService;
import com.ciyocloud.itam.service.DeviceService;
import com.ciyocloud.itam.vo.AllocationsVO;
import com.ciyocloud.itam.vo.DeviceDetailVO;
import com.ciyocloud.itam.vo.DeviceVO;
import com.ciyocloud.oplog.annotation.Log;
import com.ciyocloud.oplog.enums.BusinessType;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.List;
import java.util.Map;

@RequiredArgsConstructor
@Slf4j
@RestController
@RequestMapping("/itam/device")
public class DeviceController {

    private final DeviceService deviceService;
    private final DeviceDetailService deviceDetailService;
    private final AllocationsService allocationsService;
    private final DevicePrintService devicePrintService;

    @SaCheckPermission("itam:device:page")
    @GetMapping("/page")
    public Result<PageResultVO<DeviceVO>> queryPage(PageRequest page, DevicePageReq req) {
        return Result.success(new PageResultVO<>(deviceService.queryPageVo(page.toMpPage(), req)));
    }

    @SaCheckPermission("itam:device:page")
    @GetMapping("/list")
    public Result<List<DeviceEntity>> queryList(DevicePageReq req) {
        LambdaQueryWrapper<DeviceEntity> queryWrapper = Wrappers.<DeviceEntity>lambdaQuery();
        queryWrapper.like(StrUtil.isNotBlank(req.getAssetTag()), DeviceEntity::getName, req.getName());
        return Result.success(deviceService.list(queryWrapper));
    }

    @SaCheckPermission("itam:device:export")
    @Log(title = "设备管理", businessType = BusinessType.EXPORT)
    @GetMapping("/export")
    public void export(DevicePageReq req) {
        List<DeviceVO> list = deviceService.queryListVo(req);
        ExcelUtils.exportExcel(list, "设备数据", DeviceVO.class);
    }

    @SaCheckPermission("itam:device:import")
    @Log(title = "设备管理", businessType = BusinessType.IMPORT)
    @PostMapping("/importData")
    public Result<String> importData(MultipartFile file, @RequestParam String progressKey) throws Exception {
        if (file == null || file.isEmpty()) {
            throw new BusinessException("上传文件不能为空");
        }
        String originalFilename = file.getOriginalFilename();
        if (originalFilename == null || !originalFilename.matches(".*\\.(xlsx|xls)$")) {
            throw new BusinessException("仅支持 .xlsx 或 .xls 格式的文件");
        }
        if (file.getSize() > 10 * 1024 * 1024) {
            throw new BusinessException("文件大小不能超过 10MB");
        }

        Long userId = SecurityUtils.getUserId();
        ThreadUtil.execute(() -> {
            try (var inputStream = new ByteArrayInputStream(file.getBytes())) {
                deviceService.importDevices(progressKey, inputStream, userId);
            } catch (IOException e) {
                log.error("异步导入设备失败", e);
            }
        });
        return Result.success();
    }

    @SaCheckPermission("itam:device:query")
    @GetMapping(value = "/{id:\\d+}")
    public Result<DeviceEntity> getInfo(@PathVariable Long id) {
        return Result.success(deviceService.getById(id));
    }

    @SaCheckPermission("itam:device:add")
    @Log(title = "设备管理", businessType = BusinessType.INSERT)
    @PostMapping("/add")
    public Result<Boolean> add(@Validated(AddGroup.class) @RequestBody DeviceEntity device) {
        ValidatorUtils.validateEntity(device, AddGroup.class);
        device.setAssetsStatus(DeviceStatus.IN_STOCK);
        return Result.success(deviceService.save(device));
    }

    @SaCheckPermission("itam:device:update")
    @Log(title = "设备管理", businessType = BusinessType.UPDATE)
    @PostMapping("/update")
    public Result<Boolean> update(@RequestBody DeviceEntity device) {
        ValidatorUtils.validateEntity(device, UpdateGroup.class);
        return Result.success(deviceService.updateById(device));
    }

    @SaCheckPermission("itam:device:delete")
    @Log(title = "设备管理", businessType = BusinessType.DELETE)
    @PostMapping("/delete/{ids}")
    public Result<Boolean> delete(@PathVariable List<Long> ids) {
        return Result.success(deviceService.removeDevicesByIds(ids));
    }

    @SaCheckPermission("itam:device:scrap")
    @Log(title = "设备管理", businessType = BusinessType.UPDATE)
    @PostMapping("/scrap")
    public Result<Boolean> scrap(@RequestBody IdListRequest request) {
        return Result.success(deviceService.scrap(request.getIds()));
    }

    @SaCheckPermission("itam:device:update")
    @Log(title = "设备管理", businessType = BusinessType.UPDATE)
    @PostMapping("/recover")
    public Result<Boolean> recover(@RequestBody IdListRequest request) {
        return Result.success(deviceService.recover(request.getIds()));
    }

    @SaCheckPermission("itam:device:update")
    @Log(title = "设备管理", businessType = BusinessType.UPDATE)
    @PostMapping("/allocate")
    public Result<Boolean> allocate(@RequestBody AllocationsEntity allocations) {
        return Result.success(deviceService.allocate(allocations));
    }

    @SaCheckPermission("itam:device:update")
    @Log(title = "设备管理", businessType = BusinessType.UPDATE)
    @PostMapping("/deallocate/{id}")
    public Result<Boolean> deallocate(@PathVariable Long id) {
        return Result.success(deviceService.deallocate(id));
    }

    @SaCheckPermission("itam:accessories:page")
    @GetMapping("/allocation/page")
    public Result<PageResultVO<AllocationsVO>> queryAllocationPage(PageRequest page, AllocationsPageReq req) {
        if (req == null) {
            req = new AllocationsPageReq();
        }
        req.setItemType(AssetType.DEVICE);
        return Result.success(new PageResultVO<>(allocationsService.queryPageVo(page.toMpPage(), req)));
    }

    @GetMapping("/stats/summary")
    public Result<Map<String, Object>> getSummaryStats() {
        return Result.success(deviceService.getSummaryStats());
    }

    @SaCheckPermission("itam:device:query")
    @PostMapping(value = "/label/batch")
    public void printLabels(@RequestBody List<Long> ids, jakarta.servlet.http.HttpServletResponse response) {
        devicePrintService.printLabels(ids, response);
    }

    @SaCheckPermission("itam:device:query")
    @GetMapping(value = "/detail/{id:\\d+}")
    public Result<DeviceDetailVO> getDetail(@PathVariable Long id) {
        return Result.success(deviceDetailService.getDeviceDetail(id));
    }

}
