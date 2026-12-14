package com.fenglin.springboottest.service.impl;

import com.fenglin.springboottest.entity.MatchInfo;
import com.fenglin.springboottest.mapper.MatchInfoMapper;
import com.fenglin.springboottest.service.MatchInfoService;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import org.springframework.stereotype.Service;

@Service
public class MatchInfoServiceImpl extends ServiceImpl<MatchInfoMapper, MatchInfo> implements MatchInfoService {
}
