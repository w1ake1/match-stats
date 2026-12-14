package com.fenglin.springboottest.service.impl;

import com.fenglin.springboottest.entity.MatchVeto;
import com.fenglin.springboottest.mapper.MatchVetoMapper;
import com.fenglin.springboottest.service.MatchVetoService;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import org.springframework.stereotype.Service;

@Service
public class MatchVetoServiceImpl extends ServiceImpl<MatchVetoMapper, MatchVeto> implements MatchVetoService {
}
