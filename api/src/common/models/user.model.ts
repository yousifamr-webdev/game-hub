import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import {
  GenderEnum,
  ProviderEnum,
  RoleEnum,
} from 'src/common/enums/user.enums';
import { SecurityModule } from 'src/modules/security/security.module';
import { SecurityService } from 'src/modules/security/security.service';

export interface IUser {
  userName: string;
  email: string;
  password: string;
  provider: ProviderEnum;
  confirmedEmail: boolean;
  profilePic: string;
  banner: string;
  dateOfBirth: Date;
  phone: string;
  gender: GenderEnum;
  role: RoleEnum;
  friends: Types.ObjectId[];
  changeCreditTime: Date;
  deletedAt: Date;
  twoStepVerification: boolean;
}

@Schema({
  timestamps: true,
  strictQuery: true,
})
export class User implements IUser {
  @Prop({ type: String, required: true, unique: true })
  userName!: string;

  @Prop({ type: String, required: true, unique: true })
  email!: string;

  @Prop({
    type: String,
    required: function (this: UserDocument): boolean {
      return this.provider == ProviderEnum.System;
    },
  })
  password!: string;

  @Prop({
    type: Number,
    enum: ProviderEnum,
    default: ProviderEnum.System,
  })
  provider!: ProviderEnum;

  @Prop({ type: Boolean, default: false })
  confirmedEmail!: boolean;

  @Prop(String)
  profilePic!: string;

  @Prop(String)
  banner!: string;

  @Prop(Date)
  dateOfBirth!: Date;

  @Prop(String)
  phone!: string;

  @Prop({ type: Number, enum: GenderEnum, default: GenderEnum.Male })
  gender!: GenderEnum;

  @Prop({ type: Number, enum: RoleEnum, default: RoleEnum.User })
  role!: RoleEnum;

  @Prop({ type: [Types.ObjectId], ref: 'User', default: [] })
  friends!: Types.ObjectId[];

  @Prop(Date)
  changeCreditTime!: Date;

  @Prop(Date)
  deletedAt!: Date;

  @Prop({ type: Boolean, default: false })
  twoStepVerification!: boolean;
}

export type UserDocument = HydratedDocument<User>;

const userSchema = SchemaFactory.createForClass(User);

userSchema.index(
  { createdAt: 1 },
  {
    expireAfterSeconds: 14 * 24 * 60 * 60, // 14 days
    partialFilterExpression: { confirmedEmail: false },
  },
);


const userModel = MongooseModule.forFeatureAsync([
  {
    name: User.name,
    useFactory(SecurityService: SecurityService) {
      userSchema.pre(
        'save',
        async function (this: UserDocument & { wasNew: boolean }) {
          this.wasNew = this.isNew;

          if (this.isModified('password')) {
            this.password = await SecurityService.generateHash({
              plainText: this.password,
            });
          }

          if (this.phone && this.isModified('phone')) {
            this.phone = SecurityService.encryptValue({
              value: this.phone,
            });
          }
        },
      );

      userSchema.pre(['findOne', 'find'], function () {
        const query = this.getQuery();

        if (!query.getSoftDelete) {
          this.setQuery({ ...query, deletedAt: { $exists: false } });
        }
      });

      return userSchema;
    },
    imports: [SecurityModule],
    inject: [SecurityService],
  },
]);

export default userModel;
