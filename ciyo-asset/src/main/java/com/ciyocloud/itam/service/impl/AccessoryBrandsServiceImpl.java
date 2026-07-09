package com.ciyocloud.itam.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.ciyocloud.itam.entity.AccessoryBrandsEntity;
import com.ciyocloud.itam.mapper.AccessoryBrandsMapper;
import com.ciyocloud.itam.service.AccessoryBrandsService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * 配件品牌关联Service实现类
 */
@Service
@RequiredArgsConstructor
public class AccessoryBrandsServiceImpl extends ServiceImpl<AccessoryBrandsMapper, AccessoryBrandsEntity> implements AccessoryBrandsService {

    private final AccessoryBrandsMapper accessoryBrandsMapper;

    @Override
    public List<AccessoryBrandsEntity> getByAccessoryId(Long accessoryId) {
        return accessoryBrandsMapper.selectByAccessoryId(accessoryId);
    }

    @Override
    public List<AccessoryBrandsEntity> getByBrandId(Long brandId) {
        return accessoryBrandsMapper.selectByBrandId(brandId);
    }

    @Override
    @Transactional
    public void saveByAccessoryId(Long accessoryId, List<Long> brandIds) {
        accessoryBrandsMapper.deleteByAccessoryId(accessoryId);
        for (Long brandId : brandIds) {
            AccessoryBrandsEntity relation = new AccessoryBrandsEntity();
            relation.setAccessoryId(accessoryId);
            relation.setBrandId(brandId);
            save(relation);
        }
    }

    @Override
    @Transactional
    public void removeByAccessoryId(Long accessoryId) {
        accessoryBrandsMapper.deleteByAccessoryId(accessoryId);
    }

    @Override
    @Transactional
    public void removeByBrandId(Long brandId) {
        accessoryBrandsMapper.deleteByBrandId(brandId);
    }
}