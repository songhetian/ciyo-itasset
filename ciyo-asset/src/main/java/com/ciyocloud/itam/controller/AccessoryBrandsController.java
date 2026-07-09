package com.ciyocloud.itam.controller;

import com.ciyocloud.common.util.Result;
import com.ciyocloud.itam.entity.AccessoryBrandsEntity;
import com.ciyocloud.itam.service.AccessoryBrandsService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 配件品牌关联Controller
 */
@RestController
@RequestMapping("/itam/accessory-brands")
@RequiredArgsConstructor
public class AccessoryBrandsController {

    private final AccessoryBrandsService accessoryBrandsService;

    @GetMapping("/accessory/{accessoryId}")
    public Result<List<AccessoryBrandsEntity>> getByAccessoryId(@PathVariable Long accessoryId) {
        return Result.success(accessoryBrandsService.getByAccessoryId(accessoryId));
    }

    @GetMapping("/brand/{brandId}")
    public Result<List<AccessoryBrandsEntity>> getByBrandId(@PathVariable Long brandId) {
        return Result.success(accessoryBrandsService.getByBrandId(brandId));
    }

    @PostMapping("/accessory/{accessoryId}")
    public Result<Void> saveByAccessoryId(@PathVariable Long accessoryId, @RequestBody List<Long> brandIds) {
        accessoryBrandsService.saveByAccessoryId(accessoryId, brandIds);
        return Result.success();
    }

    @DeleteMapping("/accessory/{accessoryId}")
    public Result<Void> removeByAccessoryId(@PathVariable Long accessoryId) {
        accessoryBrandsService.removeByAccessoryId(accessoryId);
        return Result.success();
    }

    @DeleteMapping("/brand/{brandId}")
    public Result<Void> removeByBrandId(@PathVariable Long brandId) {
        accessoryBrandsService.removeByBrandId(brandId);
        return Result.success();
    }
}