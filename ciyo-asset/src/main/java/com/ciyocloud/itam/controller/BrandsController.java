package com.ciyocloud.itam.controller;

import com.ciyocloud.common.entity.request.PageRequest;
import com.ciyocloud.common.entity.vo.PageResultVO;
import com.ciyocloud.common.util.Result;
import com.ciyocloud.itam.entity.BrandsEntity;
import com.ciyocloud.itam.service.BrandsService;
import com.ciyocloud.oplog.annotation.Log;
import com.ciyocloud.oplog.enums.BusinessType;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/itam/brands")
public class BrandsController extends BaseCrudController<BrandsEntity, BrandsService, BrandsEntity> {

    private final BrandsService brandsService;

    public BrandsController(BrandsService brandsService) {
        this.brandsService = brandsService;
    }

    @Override
    protected String getPermissionPrefix() {
        return "itam:brands";
    }

    @Override
    protected BrandsService getService() {
        return brandsService;
    }

    @Override
    @Log(title = "品牌管理", businessType = BusinessType.INSERT)
    public Result<Boolean> add(@RequestBody BrandsEntity entity) {
        return super.add(entity);
    }

    @Override
    @Log(title = "品牌管理", businessType = BusinessType.UPDATE)
    public Result<Boolean> update(@RequestBody BrandsEntity entity) {
        return super.update(entity);
    }

    @Override
    @Log(title = "品牌管理", businessType = BusinessType.DELETE)
    public Result<Boolean> delete(@PathVariable List<Long> ids) {
        return super.delete(ids);
    }
}