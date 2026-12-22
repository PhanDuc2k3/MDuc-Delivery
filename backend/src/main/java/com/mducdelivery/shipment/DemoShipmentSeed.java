package com.mducdelivery.shipment;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.datasource.init.DatabasePopulatorUtils;
import org.springframework.jdbc.datasource.init.ResourceDatabasePopulator;
import org.springframework.stereotype.Component;

import javax.sql.DataSource;

@Component
@Profile("demo")
class DemoShipmentSeed implements ApplicationRunner {
    private final DataSource dataSource;

    DemoShipmentSeed(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    @Override
    public void run(ApplicationArguments args) {
        var seed = new ResourceDatabasePopulator(new ClassPathResource("demo/shipment.sql"));
        seed.setSqlScriptEncoding("UTF-8");
        DatabasePopulatorUtils.execute(seed, dataSource);
    }
}
