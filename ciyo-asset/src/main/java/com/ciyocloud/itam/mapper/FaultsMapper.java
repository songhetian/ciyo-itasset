package com.ciyocloud.itam.mapper;

import com.baomidou.mybatisplus.core.conditions.Wrapper;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.core.toolkit.Constants;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.ciyocloud.itam.entity.FaultsEntity;
import com.ciyocloud.itam.vo.FaultsVO;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface FaultsMapper extends BaseMapper<FaultsEntity> {

    Page<FaultsVO> selectPageVo(IPage<FaultsVO> page, @Param(Constants.WRAPPER) Wrapper<FaultsEntity> queryWrapper);

    List<FaultsVO> selectListVo(@Param(Constants.WRAPPER) Wrapper<FaultsEntity> queryWrapper);
}