export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable("routes", {
    id: {
      type: Sequelize.INTEGER,
      autoIncrement: true,
      primaryKey: true,
      allowNull: false,
    },
    origin_barangay: {
      type: Sequelize.STRING(150),
      allowNull: false,
    },
    destination_barangay: {
      type: Sequelize.STRING(150),
      allowNull: false,
    },
    toda_group_id: {
      type: Sequelize.INTEGER,
      allowNull: true,
    },
    travel_time_min: {
      type: Sequelize.INTEGER,
      allowNull: false,
    },
    operating_hours: {
      type: Sequelize.STRING(255),
      allowNull: true,
    },
    created_at: {
      type: Sequelize.DATE,
      allowNull: false,
      defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
    },
    updated_at: {
      type: Sequelize.DATE,
      allowNull: false,
      defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
    },
  });

  await queryInterface.addIndex(
    "routes",
    ["origin_barangay", "destination_barangay"],
    {
      name: "routes_origin_destination_index",
    }
  );

  await queryInterface.addIndex("routes", ["toda_group_id"], {
    name: "routes_toda_group_index",
  });
}

export async function down(queryInterface) {
  await queryInterface.dropTable("routes");
}