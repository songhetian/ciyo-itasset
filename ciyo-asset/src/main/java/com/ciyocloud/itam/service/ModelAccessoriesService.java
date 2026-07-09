package com.ciyocloud.itam.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.ciyocloud.itam.entity.ModelAccessoriesEntity;

import java.util.List;

/**
 * 型号配件关联Service接口
 */
public interface ModelAccessoriesService extends IService<ModelAccessoriesEntity> {

    List<ModelAccessoriesEntity> getByModelId(Long modelId);

    void saveByModelId(Long modelId, List<ModelAccessoriesEntity> accessories);

    void removeByModelId(Long modelId);
}