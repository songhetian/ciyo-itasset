package com.ciyocloud.itam.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.ciyocloud.itam.entity.ModelAccessoriesEntity;
import com.ciyocloud.itam.mapper.ModelAccessoriesMapper;
import com.ciyocloud.itam.service.ModelAccessoriesService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * 型号配件关联Service实现类
 */
@Service
@RequiredArgsConstructor
public class ModelAccessoriesServiceImpl extends ServiceImpl<ModelAccessoriesMapper, ModelAccessoriesEntity> implements ModelAccessoriesService {

    private final ModelAccessoriesMapper modelAccessoriesMapper;

    @Override
    public List<ModelAccessoriesEntity> getByModelId(Long modelId) {
        return modelAccessoriesMapper.selectByModelId(modelId);
    }

    @Override
    @Transactional
    public void saveByModelId(Long modelId, List<ModelAccessoriesEntity> accessories) {
        modelAccessoriesMapper.deleteByModelId(modelId);
        for (ModelAccessoriesEntity accessory : accessories) {
            accessory.setModelId(modelId);
            if (accessory.getQuantity() == null) {
                accessory.setQuantity(1);
            }
            save(accessory);
        }
    }

    @Override
    @Transactional
    public void removeByModelId(Long modelId) {
        modelAccessoriesMapper.deleteByModelId(modelId);
    }
}