export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable("permits", {
    id: {
      type: Sequelize.INTEGER,
      autoIncrement: true,
      primaryKey: true,
      allowNull: false,
    },
    vehicle_id: {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: "vehicles",
        key: "id",
      },
      onUpdate: "CASCADE",
      onDelete: "RESTRICT",
    },
    franchise_no: {
      type: Sequelize.STRING(100),
      allowNull: false,
      unique: true,
    },
    issue_date: {
      type: Sequelize.DATEONLY,
      allowNull: false,
    },
    expiry_date: {
      type: Sequelize.DATEONLY,
      allowNull: false,
    },
    status: {
      type: Sequelize.ENUM(
        "active",
        "expired",
        "suspended"
      ),
      allowNull: false,
      defaultValue: "active",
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

  await queryInterface.addIndex("permits", ["vehicle_id"], {
    name: "permits_vehicle_index",
  });

  await queryInterface.addIndex("permits", ["franchise_no"], {
    unique: true,
    name: "permits_franchise_unique",
  });

  await queryInterface.addIndex("permits", ["status"], {
    name: "permits_status_index",
  });

  await queryInterface.addIndex("permits", ["expiry_date"], {
    name: "permits_expiry_date_index",
  });
}

export async function down(queryInterface) {
  await queryInterface.dropTable("permits");
}