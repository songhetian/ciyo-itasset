package com.ciyocloud.itam.controller;

import com.ciyocloud.common.util.Result;
import com.ciyocloud.itam.entity.ModelAccessoriesEntity;
import com.ciyocloud.itam.service.ModelAccessoriesService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 型号配件关联Controller
 */
@RestController
@RequestMapping("/itam/model-accessories")
@RequiredArgsConstructor
public class ModelAccessoriesController {

    private final ModelAccessoriesService modelAccessoriesService;

    @GetMapping("/model/{modelId}")
    public Result<List<ModelAccessoriesEntity>> getByModelId(@PathVariable Long modelId) {
        return Result.success(modelAccessoriesService.getByModelId(modelId));
    }

    @PostMapping("/model/{modelId}")
    public Result<Void> saveByModelId(@PathVariable Long modelId, @RequestBody List<ModelAccessoriesEntity> accessories) {
        modelAccessoriesService.saveByModelId(modelId, accessories);
        return Result.success();
    }

    @DeleteMapping("/model/{modelId}")
    public Result<Void> removeByModelId(@PathVariable Long modelId) {
        modelAccessoriesService.removeByModelId(modelId);
        return Result.success();
    }
}