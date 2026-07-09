package com.ciyocloud.itam.mapper;

import com.baomidou.mybatisplus.core.conditions.Wrapper;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.core.toolkit.Constants;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.ciyocloud.itam.entity.ApplicationsEntity;
import com.ciyocloud.itam.vo.ApplicationsVO;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface ApplicationsMapper extends BaseMapper<ApplicationsEntity> {

    Page<ApplicationsVO> selectPageVo(IPage<ApplicationsVO> page, @Param(Constants.WRAPPER) Wrapper<ApplicationsEntity> queryWrapper);

    List<ApplicationsVO> selectListVo(@Param(Constants.WRAPPER) Wrapper<ApplicationsEntity> queryWrapper);
}